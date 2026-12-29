// Machines and hand tools on a two-colour, eleven- or twelve-row grid.
(() => {
  globalThis.drawWorkshop=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,min,max,abs,PI}=Math
    const base=h-1
    const tool=(id,name,draw,speed=7)=>loop('werk-'+id,name,speed,24,draw,'Werkstatt')
    const bolt=(x,y)=>sprite(x-4,y-4,['..#####','.#######','###...###','##.....##','##.....##','##.....##','###...###','.#######','..#####'])
    const flecks=(x,y,i)=>{
      for(let j=0;j<7;j++){
        const d=(i+3*j)%8
        dot(x+(j-3)*d*.50,y-d*(j%3+.6)+d*d*.16)
      }
    }
    tool('hammer','Hammer und Nagel',(i,t)=>{
      const x=cx+5,p=i%8,nail=6+floor(i/8),y=round((nail-3)*(.5-.5*cos(t*3)))
      sprite(x-4,y,['.######','########','###..###','###..###'])
      line(3,6,x+1,y+1);line(3,7,x+1,y+2)
      line(3,5,12,4+y*.35)
      line(x-3,nail,x+1,nail);line(x-1,nail,x-1,9)
      line(2,9,w-3,9);line(cx-3,base,w-5,base)
      if(p>3)for(let k=-1;k<=1;k++)line(x+6,nail,x+6+(p-3)*2,nail+k*(p-3))
    })
    tool('bohrer','Akkuschrauber',(i,t)=>{
      const x=2+round(4-4*cos(t))
      sprite(x,0,['.###########','##..##########','##############','##..##########','.###########','....###.##','...####','...###','..####','##########','##########'])
      sprite(x+14,1,['##','####','##'])
      line(x+17,2,x+26,2)
      for(let k=0;k<8;k++)dot(x+18+k,1+(i+k)%3)
      for(let j=0;j<=base;j++)line(32,j,34,j)
      for(let j=0;j<3;j++){
        const p=(i+2*j)%6
        dot(35+p,2+round(j*p*.6))
      }
    })
    tool('drucker','3D-Drucker',(i,t)=>{
      const top=base-2-round(4*(.5-.5*cos(t))),x=cx+round(8*sin(t*3+.4))
      for(const s of [-1,1]){
        const u=cx+s*16
        line(u,0,u,base);line(u+s,0,u+s,base)
        line(u,0,cx,0);line(u,base,cx,base)
      }
      line(cx-16,top-3,cx+16,top-3)
      sprite(x-3,top-4,['#######','##...##','.#####','...#'])
      for(let j=base-1;j>=top;j--){
        const r=[10,9,7,5,7,8][base-1-j]
        line(cx-r,j,cx+r,j)
        if(j<base-1)for(let a=-r+2;a<r-1;a++)if((a+j)%5!==0)dot(cx+a,j,0)
      }
      dot(cx-15,top-2);dot(cx+15,top-2)
    },6)
    tool('getriebe','Zahnradgetriebe',(_,t)=>{
      for(let k=-1;k<=1;k++){
        const x=cx+10*k,a=(k?-t:t)/2+k*PI/8
        for(let j=0;j<64;j++){
          const b=j*PI/32
          for(const r of [3,3.8])dot(x+r*cos(b),cy+r*sin(b))
          if(j%8<3)dot(x+5*cos(a+b),cy+5*sin(a+b))
        }
        for(let j=0;j<4;j++)line(x,cy,x+3*cos(a+j*PI/2),cy+3*sin(a+j*PI/2))
      }
    },6)
    tool('schluessel','Maulschlüssel',(_,t)=>{
      const x=cx-10,a=.24*sin(t),y=cy+round(17*a)
      bolt(x,cy)
      sprite(x+4,cy-4,['####','.####','..####','...####','...####','...####','..####','.####','####'])
      for(let j=-1;j<=1;j++)line(x+9,cy+j,x+23,y+j)
      sprite(x+22,y-1,['#####','##..##','#####'])
      const angle=sin(t+.25)*2
      line(x-2*cos(angle),cy-2*sin(angle),x+2*cos(angle),cy+2*sin(angle))
    })
    tool('stock','Schraubstock',(_,t)=>{
      const x=cx+round(7+5*cos(t))
      sprite(cx-16,1,['########','.#######','..######','...#####','...#####','...#####','...#####','...#####'])
      sprite(x,1,['######','#####','####','####','####','####'])
      line(cx-11,6,x,6);line(cx-11,7,x,7)
      line(cx-16,9,cx+8,9);line(cx-16,base,cx+8,base)
      line(x+2,5,cx+17,5)
      const d=round(3*cos(t*3))
      line(cx+17,5-d,cx+17,5+d)
      for(const s of [-1,1])line(cx+16,5+s*d,cx+18,5+s*d)
      for(let k=0;k<7;k++)dot(cx-8+2*k,7,0)
    })
    tool('saege','Handsäge',(i,t)=>{
      const x=round(7+5*sin(t)),y=round(1+cos(t))
      sprite(x,y,['.######','##....##','#.....##','##....##','.######'])
      line(x+7,y+1,x+28,5)
      line(x+7,y+2,x+28,5)
      line(x+7,y+3,x+28,6)
      for(let j=0;j<11;j++)dot(x+7+2*j,round(y+4+(3-y)*j/10))
      line(cx-2,8,cx+17,8);line(cx+3,9,cx+3,base);line(cx+14,9,cx+14,base)
      for(let k=0;k<6;k++)dot(cx-1-k,8+(i+k*2)%4)
    })
    tool('loeten','Lötstation',(i,t)=>{
      const y=round(2-2*cos(t))
      sprite(1,y,['#############','##..#######.##','#############'])
      line(14,y+1,22,y+3);line(14,y+2,20,y+3)
      line(22,y+3,25,y+4)
      line(w-4,2,cx+3,8)
      sprite(cx-12,8,['#####..####..#####..####','..#####################','..#..#..#..#..#..#..#'])
      for(let k=0;k<7;k++)dot(cx+4+1.5*sin(t*2-k*.9),6-k)
      if(i>8&&i<17)spark(25,7,2)
    })
    tool('band','Rollmaß',(i,t)=>{
      sprite(2,1,['..########','.##########','###......###','##..####..##','##.#....#.##','##..####..##','###......###','############','.##########'])
      const x=round(cx+5-12*cos(t))
      line(13,7,x,7);line(13,9,x,9)
      for(let j=x;j>=13;j-=3)dot(j,8)
      line(x,5,x,base);line(x+1,6,x+1,base)
      const u=round(2*cos(t*2)),v=round(sin(t*2))
      line(7-u,5-v,7+u,5+v)
    })
    tool('zange','Kneifzange',(_,t)=>{
      const x=cx+5,d=round(2-2*cos(t*2))
      line(x+11,0,x+11,4-d*.25);line(x+11,6+d*.25,x+11,base)
      for(const s of [-1,1]){
        const y=cy+s*(d+1)
        line(x,cy,x-19,y);line(x-5,cy+s,x-20,y+s)
        line(x,cy,x+6,cy-s*(d+2)*.6);line(x+1,cy,x+7,cy-s*(d+2)*.6)
        line(x+6,cy-s*(d+2)*.6,x+11,cy-s*d*.6)
      }
      sprite(x-2,cy-2,['.###','#####','#####','#####','.###']);dot(x,cy,0)
      spark(x+14,cy+round(2*cos(t)),round(1+sin(t*3)))
    })
    tool('rolle','Farbroller',(_,t)=>{
      const x=round(2+11*(1-cos(t)))
      for(let j=1;j<=6;j++){
        line(1,j,x-2,j)
        if(j===6)for(let k=2;k<x-3;k+=5)line(k,j,k,7+sin(t+k))
      }
      sprite(x,0,['.####','######','##.###','##.###','##.###','######','.####'])
      line(x+6,3,x+10,3);line(x+10,3,x+10,7)
      line(x+10,7,x+6,7)
      sprite(x+5,7,['###','###','###','###'])
      dot(x-2,base-1+cos(3*t))
    })
    tool('kolben','Kurbeltrieb',(_,t)=>{
      const x=cx-13,y=cy,r=5
      for(let j=0;j<48;j++)dot(x+r*cos(j*PI/24),y+r*sin(j*PI/24))
      const pin=x+4*cos(t*2),v=y+4*sin(t*2),p=round(pin+Math.sqrt(225-(v-y)**2))
      line(x,y,pin,v);line(pin,v,p,y);line(pin,v+1,p,y+1)
      sprite(p-1,cy-3,['###.###','###.###','###.###','#.#.###','###.###','###.###','###.###'])
      for(const s of [-1,1])line(cx-4,y+4*s,cx+17,y+4*s)
      line(cx+17,y-4,cx+17,y+4)
      if(cos(t*2)>.4)flecks(cx+14,cy+1,round(t*12/PI))
    })
    tool('amboss','Schmiedefeuer',(i,t)=>{
      sprite(cx-12,4,['########################','..####################','.....###############','.........########','.........########','.......############','......##############'])
      for(let j=0;j<8;j++){
        const a=round(2+sin(t*3+j*.8)+cos(t*2-j))
        line(cx-4+j,3,cx-4+j+sin(t+j),3-a)
      }
      for(const s of [-1,1])for(let j=0;j<5;j++){
        const p=(i+j*3)%12
        dot(cx+s*(7+p),3+round(p*p/16-3*sin(j)))
      }
    })
    tool('waage','Wasserwaage',(_,t)=>{
      const d=round(2*sin(t)),x=round(cx+7*sin(t+.2))
      for(let k=2;k<w-2;k++){
        const y=cy+round(d*(cx-k)/cx)
        dot(k,y-2);dot(k,y+2)
        if(k<6||k>w-7||abs(k-cx)===4)line(k,y-2,k,y+2)
      }
      sprite(x-2,cy-1-round(d*(x-cx)/cx),['.###','#...#','.###'])
      for(const s of [-1,1])line(cx,8,cx+s*4,base)
    },6)
    tool('buehne','Hebebühne',(i,t)=>{
      const y=round(2-2*cos(t))
      sprite(cx-12,y,['.....##########','....##....##..##','.####################','#######################','..###............###'])
      line(cx-14,y+5,cx+14,y+5)
      for(const s of [-1,1]){
        line(cx+s*15,1,cx+s*15,base);line(cx+s*16,1,cx+s*16,base)
        line(cx+s*18,y+4,cx+s*13,y+4)
        line(cx+s*8,y+5,cx-s*8,base)
        for(let k=2;k<base;k++)if((k+i)%4===0)dot(cx+s*16,k,0)
        spark(cx+s*19,2,1+Number(cos(3*t+s)>0))
      }
      line(cx-18,base,cx+18,base)
    },6)
    tool('schieber','Messschieber',(_,t)=>{
      const x=cx+round(6*cos(t))
      line(4,3,w-3,3);line(4,5,w-3,5)
      for(let j=4;j<w-2;j+=3)dot(j,4)
      sprite(3,0,['##','###','####','####','####','####','####','###','##','#'])
      sprite(x,0,['...##','..###','.####','#####','#####','#####','#####','..###','...##','....#'])
      const y=round(6+sin(t*2))
      for(let j=x+7;j<w-4;j+=3)dot(j,y+1)
      line(8,base,x+1,base);line(8,base,10,base-1);line(x,base,x-2,base-1)
    })
  }
})()
