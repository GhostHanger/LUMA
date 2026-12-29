// Emoji-like reactions use the full width of the display for eyes and expressions.
(() => {
  globalThis.drawFaces=({cx,w,h,loop,dot,line,sprite,spark})=>{
    const {round,sin,cos,PI,abs,max}=Math
    const act=(id,title,draw,speed=6)=>loop('face-'+id,title,speed,24,draw,'Gesichter')
    const stamp=(x,y,s,ink=1)=>s.split('/').forEach((row,j)=>{
      for(let k=0;k<row.length;k++)if(row[k]==='#')dot(x+k,y+j,ink)
    })
    const both=(fn,gap=10)=>{for(const s of [-1,1])fn(cx+s*gap,s)}
    const grin=(v,y=7)=>{for(let j=-4;j<=4;j++)dot(cx+j,y+round(v*(1-(j/4)**2)))}
    function eye(x,y,dx=0,dy=0,shut=false){
      if(shut){line(x-4,y,x+4,y);return}
      stamp(x-4,y-3,'..#####./.#######/#########/#########/#########/.#######/..#####')
      stamp(x+dx-1,y+dy-1,'###/###/###',0)
      dot(x+dx-1,y+dy-1)
    }
    const drop=(x,y)=>stamp(x-1,y,'.#./.#./###/.#.')
    const happy=(x,y)=>stamp(x-3,y,'..###/.#...#/#.....#')
    const heart=(x,y)=>stamp(x-4,y,'.###.###/#########/#########/.#######/..#####/...###/....#')
    act('look','Seitenblick',(i,t)=>{
      const dx=round(2.4*sin(t)),dy=round(cos(t*2))
      both(x=>eye(x,4,dx,dy,i===11||i===12))
      for(const s of [-1,1]){
        const x=cx+s*10
        line(x-3,0,x+3,round(.5+.5*cos(t+s)))
      }
      line(cx-2+dx,8,cx+2+dx,8);dot(cx+3+dx,7)
      if(i>14&&i<21)spark(w-4,2,2)
    })
    act('love','Herzaugen',(i,t)=>{
      both((x,s)=>{
        heart(x,1+round(sin(t*2+s)))
        spark(cx+18*s,5+3*sin(t+s),1+round(1+cos(t*2)))
      })
      grin(2)
    })
    act('laugh','Lachtränen',(i,t)=>{
      const dy=round(sin(t*3))
      both((x,s)=>{
        happy(x,2+dy)
        const age=(i+(s>0?3:0))%8
        drop(x+(4+age*.5)*s,4+age)
        if(age<3)dot(x+7*s,3)
        dot(x+8*s,3+3*cos(t+s))
      })
      const y=6+dy
      for(let j=0;j<4;j++)line(cx-4+j,y+j,cx+4-j,y+j)
      line(cx-2,y+2,cx+2,y+2)
      if(i%8<4)for(let j=-2;j<=2;j++)dot(cx+j,y+1,0)
    })
    act('glasses','Cool bleiben',(i,t)=>{
      const y=round(1.5+1.5*cos(t))
      line(cx-19,y,cx+19,y)
      both((x,s)=>{
        for(let k=1;k<6;k++){
          const r=k<4?6:9-k
          line(x-r,y+k,x+r,y+k)
          for(let j=0;j<2;j++){
            const q=(i+3*j)%24-10-k
            if(abs(q)<r)dot(x+q,y+k,0)
          }
        }
        spark(cx+19*s,6,1+round(cos(t*2+s)))
      },9)
      line(cx-3,9,cx+2,9);dot(cx+3,8);dot(cx+4,7)
    })
    act('shock','Ganz große Augen',(i,t)=>{
      const q=round(sin(t))
      both((x,s)=>{
        eye(x,4,round(1.7*cos(t)),q)
        line(x+s*7,3,x+s*(9+sin(t*2+s)),1)
        if(i%12<7){line(x+s*7,5,x+s*10,5);line(x+s*7,7,x+s*9,9)}
      })
      stamp(cx-2,4+q,'..#./.#.#/#...#/#...#/.#.#/..#')
    })
    act('sleep','Schlafmodus',(i,t)=>{
      both((x,s)=>{
        const y=4+round(cos(t))
        stamp(x-4,y,'#.......#/.#######')
        for(let j=0;j<3;j++)dot(x-3*s+j*3*s,y+2)
      },8)
      if(i<14)stamp(cx-1,7,'###/#.#/###')
      else line(cx-2,8,cx+2,8)
      const y=6-i%12*.6
      stamp(w-6,round(y),'#####/...#/..#/.#/#####')
      stamp(2,round(4+3*sin(t)),'###/.#/###')
    })
    act('wink','Kussmund',(i,t)=>{
      eye(cx-11,4,1,0,i===22)
      if(i>4&&i<19)happy(cx+9,3)
      else eye(cx+9,4,-1,0)
      stamp(cx-2,6,'###/...#/.##/...#/###')
      if(i>=4){
        const x=cx+3+round((i-4)*.85),y=8-round((i-4)*.35)
        stamp(x,y,'#.#/###/.#.')
      }
    })
    act('hungry','Lecker!',(i,t)=>{
      both(x=>happy(x,2))
      line(cx-6,6,cx+6,6)
      const d=round(2-2*cos(t))
      for(let j=0;j<d;j++)line(cx+1,7+j,cx+5,7+j)
      if(d>1){dot(cx+3,7,0);dot(cx+1,6+d,0);dot(cx+5,6+d,0)}
      for(let j=0;j<2;j++)spark(4+j*4,2+j*5,1+round(sin(2*t+j)))
      drop(w-5,i%12)
    })
    act('angry','Dampf ablassen',(i,t)=>{
      both((x,s)=>{
        line(x-4*s,4,x+4*s,1);line(x-4*s,5,x+4*s,2)
        line(x-3,6,x+3,6);dot(x-2*s,5)
        for(let j=0;j<4;j++)dot(x+(7+.9*sin(t*3+j))*s,9-j-(i%6))
      })
      grin(-2,10)
    })
    act('dizzy','Drehwurm',(i,t)=>{
      both((x,s)=>{
        for(let j=0;j<56;j++){
          const r=.082*j,a=j*.21+t*s
          dot(x+1.1*r*cos(a),5+r*sin(a))
        }
        spark(x+8*s,3,1+round(sin(t*2+s)))
      })
      for(let j=-4;j<=4;j++)dot(cx+j,8+round(sin(t*2+j)))
    })
    act('money','Dollarblick',(i,t)=>{
      both((x,s)=>{
        stamp(x-3,1+round(sin(t+s)),'...#/..#####/.#.#/.#.#/..###/...#.#/...#.#/#####/...#')
        const d=(i+6*s+12)%12
        if(d<9)stamp(cx+s*18-1,d-1,'.#/#.#/#.#/.#')
      })
      grin(2)
    })
    act('tears','Heulsuse',(i,t)=>{
      both((x,s)=>{
        stamp(x-4,2,'..#####/.#.....#/#.......#')
        for(let j=5;j<h;j++){
          const a=x+s*3+round(sin(j*.8-t*3))
          dot(a,j);dot(a+s,j)
        }
        for(let j=0;j<5;j++)dot(x+j*s,9+round(cos(t+j)))
      })
      grin(-2,9);line(cx-2,9,cx+2,9)
    })
    act('star','Sternenblick',(i,t)=>{
      both((x,s)=>{
        for(let j=0;j<5;j++){
          const a=t*s+j*2*PI/5
          line(x+4*cos(a),4+4*sin(a),x+4*cos(a+4*PI/5),4+4*sin(a+4*PI/5))
        }
        spark(x+8*s,5,1+round(sin(t*3)))
      })
      grin(3)
    })
    act('mask','Geheimagent',(i,t)=>{
      const dx=round(2*sin(t))
      line(cx-17,3,cx+17,3);line(cx-13,2,cx+13,2);line(cx-8,1,cx+8,1);line(cx-7,0,cx+7,0)
      both((x,s)=>{
        stamp(x-4,4,'#########/#########/.#######/..#####')
        stamp(x-2+dx,5,'###/###',0)
        // A reflection sweeps from the left lens to the right.
        const sweep=i-(s<0?1:13)
        for(let y=0;y<4;y++)if(abs(sweep-y-4)<5-max(0,y-1))dot(x+sweep-4-y,4+y,0)
      },8)
      stamp(cx-5,8,'....###/.#########/#.........#')
      const gleam=round(12*sin(t))
      for(let j=0;j<3;j++)dot(cx+gleam-j,3-j,0)
      spark(cx+gleam+2,1,i%12<4?2:1)
    })
    act('cat','Schnurren',(i,t)=>{
      both((x,s)=>{
        const a=x+s*4
        const tip=a+s*round(2*sin(2*t+s))
        line(tip,0,a,5);line(tip,0,x,3)
        if(i===17||i===18)line(x-2,5,x+2,5)
        else stamp(x-1+round(sin(t)),3,'###/###/###')
        for(let k=0;k<2;k++)line(x+s*2,8+k,x+s*9,6+k*4+round(sin(t*2+k+s)))
      },7)
      stamp(cx-4,6,'...###/....#/#...#...#/.###.###')
    })
    act('alien','Außerirdisch',(i,t)=>{
      const y=round(1+cos(t))
      both((x,s)=>{
        line(x-s*2,4,x+3*s,y)
        spark(x+4*s,y+1,2)
        stamp(x-3,5,'#######/#.....#/#.....#/#######')
        line(x+2*sin(t),6,x+2*sin(t),7)
        for(let k=0;k<3;k++)dot(x+s*(7+k),y+5+k)
      },9)
      for(let j=0;j<5;j++)dot(cx-4+j*2,9+cos(t*2+j))
    })
  }
})()
