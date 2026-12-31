"""第 4 讲第 117 页。Python 3 + NumPy。每次从同一小块样本开始。"""
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view

def synth(sample, window=(5,5), metric='sad', size=32, seed=42):
    rng = np.random.default_rng(seed)
    a = np.asarray(sample, dtype=float)  # 以浮点数相减，避免无符号整数回绕
    h,w = a.shape
    m,n = window
    if not (3<=m<=h and 3<=n<=w and m%2 and n%2 and size>=3):
        raise ValueError('两个窗口边长需为奇数，至少为 3 且不超过样本对应边长')
    # 每个候选是一个完整的样本窗口，中心像素是将来可能复制的值。
    patches = sliding_window_view(a, (m,n)).reshape(-1,m,n)
    ry,rx = m//2,n//2
    out = np.full((size+2*ry,size+2*rx),np.nan)
    target = out[ry:ry+size,rx:rx+size]
    sy,sx = rng.integers([h-2,w-2])
    mid = size//2-1
    target[mid:mid+3,mid:mid+3] = a[sy:sy+3,sx:sx+3]
    while np.isnan(target).any():
        # 先列出贴着已知块的所有空位，再逐个填这一圈。
        known = ~np.isnan(out)
        count = sliding_window_view(known,(3,3)).sum(axis=(-2,-1))
        ring = count[ry-1:ry-1+size,rx-1:rx-1+size]
        frontier = np.argwhere(np.isnan(target) & (ring>0))
        for y,x in rng.permutation(frontier):
            box = out[y:y+m,x:x+n]
            mask = ~np.isnan(box)  # 真正的黑色 0 仍参加比较
            diff = np.abs(patches[:,mask]-box[mask])
            if metric=='sad':
                cost = diff.sum(axis=1)                  # 绝对差之和
            elif metric=='cap':
                cost = np.minimum(diff,40).sum(axis=1)   # 限制单个离群值的影响
            elif metric=='ssd':
                cost = (diff**2).sum(axis=1)             # 平方差基线
            else:
                raise ValueError(metric)
            # 在本次最低误差的 1.1 倍以内均匀抽取，复制中心，不覆盖旧邻居。
            eligible = np.flatnonzero(cost<=1.1*cost.min())
            target[y,x] = patches[rng.choice(eligible),ry,rx]
    return target.copy()

def experiment():
    # 斜向明暗条纹，周期 6；加入少量细小扰动，便于比较近似匹配。
    y,x = np.indices((18,18))
    a = np.where((x+y)%6<3,45,210)+np.random.default_rng(7).integers(-24,25,(18,18))
    yield 'sample',a
    for m,n,metric in [(3,3,'sad'),(5,5,'sad'),(3,7,'sad'),(7,3,'sad'),(3,3,'cap'),(3,3,'ssd')]:
        yield f'{m}x{n}-{metric}',synth(a,(m,n),metric)

if __name__=='__main__':
    for name,img in experiment():
        # 沿横向相隔一个周期的两个格，是否仍属于同一明暗档？
        bright = img>128
        print(name, round(100*np.mean(bright[:,6:] == bright[:,:-6]),2))
        np.savetxt(name+'.txt',img,fmt='%d')

