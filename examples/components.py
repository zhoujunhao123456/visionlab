"""第 3 讲第 96 页。Python 3，无第三方依赖，坐标从 1 开始。"""
from collections import deque

def components(mask, eight=False):
    h, w = len(mask), len(mask[0]) if mask else 0
    if any(len(row) != w for row in mask):
        raise ValueError("每行长度必须相同")
    offsets = [(1,0),(-1,0),(0,1),(0,-1)]
    if eight:
        offsets += [(1,1),(-1,1),(1,-1),(-1,-1)]
    labels = [[0]*w for _ in range(h)]
    stats = []
    for y in range(h):
        for x in range(w):
            if not mask[y][x] or labels[y][x]:
                continue
            # 只有还没访问过的前景能启动一个新区域。
            k = len(stats)+1
            q = deque([(x,y)])
            labels[y][x] = k
            area = sx = sy = 0
            left = right = x
            top = bottom = y
            while q:
                u,v = q.popleft()
                area += 1
                sx += u+1
                sy += v+1
                left, right = min(left,u), max(right,u)
                top, bottom = min(top,v), max(bottom,v)
                for dx,dy in offsets:
                    a,b = u+dx, v+dy
                    if 0<=a<w and 0<=b<h and mask[b][a] and not labels[b][a]:
                        labels[b][a] = k  # 两条路通到同一格时，第二条路不会重复入队。
                        q.append((a,b))
            stats.append((k,area,(sx/area,sy/area),(left+1,top+1,right+1,bottom+1)))
    return labels,stats

if __name__ == "__main__":
    mask = [[1,0,1,0,1],[1,0,1,0,1],[1,1,1,0,0]]
    labels,stats = components(mask)
    for row in labels:
        print(*row)
    for record in stats:
        print(record)   # 编号，面积，质心，含端点的外接框
    assert sum(row[1] for row in stats) == sum(map(sum,mask))
    assert len(components([[1,0],[0,1]])[1]) == 2
    assert len(components([[1,0],[0,1]],eight=True)[1]) == 1
