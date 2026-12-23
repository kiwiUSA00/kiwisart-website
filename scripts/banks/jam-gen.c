// Jam bank generator: random 6x6 boards; explore the whole reachable set; pick the position farthest (in moves) from any solved one.
// A move = one vehicle slid any distance. Target car 'A' is horizontal on row 2 and is solved when it reaches cols 4-5.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#define MAXV 14
#define HS (1<<22)
typedef struct{int n;int len[MAXV],hor[MAXV],fix[MAXV];} Layout;   // fix = row (hor) or col (vert)
static uint64_t rs=88172645463325252ULL;static inline uint32_t rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return (uint32_t)(rs>>11);}
static uint64_t *keys;static int32_t *dist;static uint64_t *queue;static int nst;
static inline uint64_t pack(const int *p,int n){uint64_t k=0;for(int i=0;i<n;i++)k|=(uint64_t)p[i]<<(3*i);return k;}
static inline void unpack(uint64_t k,int *p,int n){for(int i=0;i<n;i++)p[i]=(k>>(3*i))&7;}
static int find(uint64_t k,int add){uint32_t h=(uint32_t)((k*0x9E3779B97F4A7C15ULL)>>42)&(HS-1);for(;;){if(dist[h]==-2){if(!add)return -1;keys[h]=k;dist[h]=-1;return h;}if(keys[h]==k)return h;h=(h+1)&(HS-1);}}
static void grid(const Layout *L,const int *p,char *g){memset(g,0,36);for(int i=0;i<L->n;i++)for(int k=0;k<L->len[i];k++){int r=L->hor[i]?L->fix[i]:p[i]+k,c=L->hor[i]?p[i]+k:L->fix[i];g[r*6+c]=i+1;}}
static uint64_t *all;static int nall;
static int neighbors(const Layout *L,uint64_t k,uint64_t *out){int p[MAXV];char g[36];unpack(k,p,L->n);grid(L,p,g);int m=0;
  for(int i=0;i<L->n;i++){int f=L->fix[i],len=L->len[i];
    for(int q=p[i]-1;q>=0;q--){int cell=L->hor[i]?f*6+q:q*6+f;if(g[cell])break;uint64_t nk=(k&~((uint64_t)7<<(3*i)))|((uint64_t)q<<(3*i));out[m++]=nk;}
    for(int q=p[i]+1;q+len<=6;q++){int cell=L->hor[i]?f*6+q+len-1:(q+len-1)*6+f;if(g[cell])break;uint64_t nk=(k&~((uint64_t)7<<(3*i)))|((uint64_t)q<<(3*i));out[m++]=nk;}}
  return m;}
int main(int argc,char **argv){int want=argc>1?atoi(argv[1]):1000;int minmv=argc>2?atoi(argv[2]):8;rs^=(uint64_t)(argc>3?atoll(argv[3]):1)*0x2545F4914F6CDD1DULL;
  keys=malloc(sizeof(uint64_t)*HS);dist=malloc(sizeof(int32_t)*HS);queue=malloc(sizeof(uint64_t)*HS);all=malloc(sizeof(uint64_t)*HS);int got=0;long tries=0;
  while(got<want&&tries<200000000){tries++;Layout L;int p[MAXV];char g[36];memset(g,0,36);L.n=1;L.len[0]=2;L.hor[0]=1;L.fix[0]=2;p[0]=rnd()%3;g[12+p[0]]=g[13+p[0]]=1;
    int nv=7+rnd()%7;for(int t=0;t<60&&L.n<nv;t++){int len=(rnd()%100<28)?3:2,hor=rnd()&1,fix=rnd()%6,pos=rnd()%(7-len);if(hor&&fix==2)continue;int ok=1;for(int k=0;k<len;k++){int r=hor?fix:pos+k,c=hor?pos+k:fix;if(g[r*6+c])ok=0;}if(!ok)continue;
      for(int k=0;k<len;k++){int r=hor?fix:pos+k,c=hor?pos+k:fix;g[r*6+c]=L.n+1;}L.len[L.n]=len;L.hor[L.n]=hor;L.fix[L.n]=fix;p[L.n]=pos;L.n++;}
    if(L.n<7)continue;
    // explore the component
    for(int i=0;i<HS;i++)dist[i]=-2;nall=0;uint64_t s0=pack(p,L.n);find(s0,1);all[nall++]=s0;int head=0;uint64_t nb[64];int big=0;
    while(head<nall){uint64_t k=all[head++];int m=neighbors(&L,k,nb);for(int j=0;j<m;j++){int h=find(nb[j],0);if(h<0){find(nb[j],1);all[nall++]=nb[j];if(nall>1500000){big=1;break;}}}if(big)break;}
    if(big)continue;
    // distance from the solved set
    int qh=0,qt=0;for(int i=0;i<nall;i++){if((all[i]&7)==4){int h=find(all[i],0);dist[h]=0;queue[qt++]=all[i];}}
    if(!qt)continue;int far=0;uint64_t fk=0;
    while(qh<qt){uint64_t k=queue[qh++];int d=dist[find(k,0)];if(d>far){far=d;fk=k;}int m=neighbors(&L,k,nb);for(int j=0;j<m;j++){int h=find(nb[j],0);if(dist[h]==-1){dist[h]=d+1;queue[qt++]=nb[j];}}}
    if(far<minmv)continue;
    // pick a start at the farthest distance; print grid letters and the move count
    int q[MAXV];unpack(fk,q,L.n);grid(&L,q,g);char out[37];for(int i=0;i<36;i++)out[i]=g[i]?('A'+g[i]-1):'.';out[36]=0;printf("%s %d %d %d\n",out,far,L.n,nall);fflush(stdout);got++;}
  return 0;}
