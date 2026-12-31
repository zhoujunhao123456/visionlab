// 第 2 讲第 71 页。g++ -std=c++17 -O2 edge.cpp -o edge
// 直接运行用内置样本。也可用 edge --input 从标准输入读 高 宽 和逐行灰度（0~255）。
#include <iostream>
#include <vector>
#include <queue>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;
using Image = vector<vector<double>>;

int main(int argc, char** argv) {
    int h=13, w=17;
    const bool custom=argc>1 && string(argv[1])=="--input";
    if(custom && (!(cin>>h>>w) || h<3 || w<3 || 1LL*h*w>16000000)) return 1;
    Image src(h,vector<double>(w)), smooth=src, mag=src, angle=src, thin=src;
    for(int y=0;y<h;y++) for(int x=0;x<w;x++){
        if(custom){
            if(!(cin>>src[y][x]) || !(src[y][x]>=0 && src[y][x]<=255))return 1;
        }else src[y][x]=x>=8 ? 160 : 20;
    }
    // 1. 在边界复制最近的像素，用 [1,2,1] 的外积平滑，除以 16 保持常量。
    int k[]={1,2,1};
    for(int y=0;y<h;y++)for(int x=0;x<w;x++)
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)
            smooth[y][x]+=k[j+1]*k[i+1]*src[clamp(y+j,0,h-1)][clamp(x+i,0,w-1)]/16.0;
    // 2. Sobel 求水平、竖直变化。坐标向右、向下为正，最外圈不参与检测。
    for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){
        double gx=0,gy=0;
        for(int i=-1;i<=1;i++){
            gx+=k[i+1]*(smooth[y+i][x+1]-smooth[y+i][x-1]);
            gy+=k[i+1]*(smooth[y+1][x+i]-smooth[y-1][x+i]);
        }
        mag[y][x]=hypot(gx,gy);
        angle[y][x]=atan2(gy,gx);
    }
    // 3. 梯度方向量化为四个轴，在法向两侧比较。一侧严格大于，打破并列。
    int dx[]={1,1,0,-1},dy[]={0,1,1,1};
    for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){
        int d=(int(round(angle[y][x]*4/acos(-1.0)))+4)%4;
        double v=mag[y][x];
        if(v>mag[y-dy[d]][x-dx[d]] && v>=mag[y+dy[d]][x+dx[d]]) thin[y][x]=v;
    }
    // 4. 先保存所有强边。阈值作用于未缩放的梯度幅值。
    const double low=80,high=200;
    vector<string> edge(h,string(w,'.'));
    queue<pair<int,int>> q;
    auto add=[&](int y,int x){edge[y][x]='#';q.push({y,x});};
    for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++)
        if(thin[y][x]>=high)add(y,x);
    // 5. 从强边向八邻域追踪弱边。入队即标记；外圈 thin 为 0，不会入队。
    while(!q.empty()){
        auto [y,x]=q.front();q.pop();
        for(int j=y-1;j<=y+1;j++)for(int i=x-1;i<=x+1;i++)
            if(edge[j][i]=='.' && thin[j][i]>=low)add(j,i);
    }
    // 同一输入下，比较直接用高阈值切梯度与完整流程。
    cout<<"threshold | linked\n";
    for(int y=0;y<h;y++){
        for(double v:mag[y])cout<<(v>=high?'#':'.');
        cout<<" | "<<edge[y]<<'\n';
    }
}
