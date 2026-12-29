// Cats in miniature. Coordinates are in LEDs, with the ground at the last row.
(() => {
  globalThis.drawCats=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,min,max,abs,PI}=Math
    const base=h-1
    const cat=(id,name,draw,speed=7)=>loop('katzen-'+id,name,speed,24,draw,'Katzen')
    const face=['#.......#','##.....##','#########','##.###.##','#########','.###.###','..#####']
    const side=['#...#','##.##','######','###.###','######']
    function tail(x,y,t,s=1){
      let u=x,v=y
      for(let j=1;j<8;j++){
        const a=t-.48*j
        const px=x+s*(j<5?j:5+sin(a)),py=y-min(4,j*.7)+sin(a)
        line(u,v,px,py);u=px;v=py
      }
    }
    function stars(i){
      for(const [x,y,j] of [[4,3,7],[9,7,5],[w-5,6,2],[w-10,2,9]])
        spark(x,y,[0,1,1,2,2,2,1,1,1,0,0,0][(i+j)%12])
    }
    cat('karton','Kartonüberraschung',(_,t)=>{
      const y=round((.5+.5*cos(t))**2*7),x=cx-4+round(2*sin(t))
      sprite(x,y,face.slice(0,7-y))
      sprite(cx-10,7,['#####################','.#.................#','.#.................#','.###################'])
      for(const s of [-1,1]){
        line(cx+10*s,7,cx+15*s,5+round(2*cos(t)))
        line(cx+10*s,8,cx+15*s,6+round(2*cos(t)))
        if(y<3)sprite(cx+6*s-1,6,['###','#.#'])
      }
      tail(cx+10,9,t*2)
    })
    cat('wolle','Wollknäuel',(_,t)=>{
      const x=cx+9+round(6*cos(t)),y=base-6
      for(let k=0;k<6;k++)dot(15+k,9+sin(t*2+k))
      for(let k=18;k<x;k++)dot(k,base-1+sin(k*.8+t*2))
      sprite(x-4,y,['..#####','.##...##','##.....##','##.....##','##.....##','.##...##','..#####'])
      const a=3*sin(t)
      for(let j=-1;j<=1;j++){
        const u=x+j*2*cos(a),v=y+3+j*2*sin(a)
        line(u+2*sin(a),v-2*cos(a),u-2*sin(a),v+2*cos(a))
      }
      sprite(7,y-3,side)
      sprite(3,y+1,['..########','.#########','##########','###..#####','###..##.##','###..##.##'])
      const paw=round(14-4*cos(t))
      line(11,y+2,paw,y+2+sin(t*2));line(11,y+3,paw,y+3+sin(t*2))
      tail(5,y+2,t,-1)
    })
    cat('maus','Mäusejagd',(i,t)=>{
      const x=cx-13+round(3*sin(t)),y=base-8-round(abs(sin(t*3)))
      sprite(x+9,y,side)
      sprite(x,y+3,['.###########','############','###########'])
      for(let k=0;k<4;k++){
        const u=x+1+floor(k/2)*8
        line(u,y+5,u+3*cos(t*3+k*PI),base-(k+i)%2)
      }
      for(let k=0;k<7;k++)dot(x-k,y+4-k*.4+sin(t*3-k*.6))
      const m=cx+11+round(3*sin(t+.6))
      sprite(m,base-4,['...##','.######','###.#.##','.########','..#..#'])
      for(let k=0;k<6;k++)dot(m-k,base-2+sin(t*3+k*.8))
      for(let k=0;k<3;k++)line(cx-21+k*2,2*k+1,cx-18+k,2*k+1)
    },8)
    cat('dach','Dachkatze',(i,t)=>{
      const x=cx-6,u=x+round(1.5*sin(t)),a=i/24
      for(const s of [-1,1])line(x,7,x+12*s,base)
      // A shooting star passes above the roof. The cat turns to follow it.
      sprite(u-3,0,['#....#','######','######','.####'])
      sprite(x-3,4,['.####','######','######','######'])
      if(i!==19)for(const s of [-1,1])dot(u+s+round(sin(t)),2,0)
      tail(x+4,7,t*2)
      sprite(w-11,0,['..###','.##','##','##','.##...#','..####'])
      const q=round(w*a)
      if(abs(q-u)>5){
        const y=round(2+2*cos(t))
        spark(q,y,2)
        for(let j=1;j<7;j++)if(abs(q-j-u)>4)dot(q-j,y-j*.45)
      }
      for(const [b,y,k] of [[3,2,1],[9,5,4],[cx+6,2,8]])spark(b,y,1+Number((i+k)%12<4))
      for(let k=0;k<4;k++){
        const v=w-16+k*4
        line(v,base,v,base-2-(k%2));line(v,base-1,v+2,base-1)
      }
    },6)
    cat('glueck','Winkekatze',(i,t)=>{
      const x=cx-5,y=round(2-2*cos(t*2))
      sprite(x-4,0,face)
      sprite(x-6,6,['.###########','##....#....##','###.#####.###','###.#####.###','#####...#####'])
      line(x+6,8,x+9,y+2);line(x+7,8,x+10,y+2)
      sprite(x+8,y,['.###','#####','#####','.###'])
      for(let k=0;k<3;k++){
        const p=(i+k*8)%24
        sprite(w-9+round(1.5*sin(t+k)),base-floor(p*.6),['.###','##.##','.###'])
      }
      spark(5,cy,1+round(.6+.6*cos(t)))
    })
    cat('napf','Futterzeit',(_,t)=>{
      const x=cx-2,y=round(1.5-1.5*cos(2*t))
      sprite(x-14,4,['...###########','..############','.#############','#############','######..#####','####....##.##','#####...##.##'])
      tail(x-12,6,t*2,-1)
      sprite(x,1+y,side)
      line(x-2,4,x+2,4+y)
      sprite(x+3,base-2,['##############','.############','..##########'])
      for(let k=0;k<5;k++)if(k>y/2)dot(x+5+k*2,base-3-k%2)
      for(let k=0;k<3;k++)dot(x+5+k*3,1+round(2+2*sin(t+k)))
    })
    cat('angeln','Fisch am Haken',(_,t)=>{
      sprite(4,base-9,face)
      sprite(3,base-3,['.#########','###########','##..###..##','##..###..##'])
      const x=cx+6+round(6*sin(t)),y=round(4+cos(t*2+.9))
      line(cx+6,0,x,y)
      sprite(x-5,y,['..#####..#','.#######.#','##.#######','.#######.#','..#####..#'])
      const reach=4+round(4*max(0,-sin(t)))
      line(11,7,12+reach,7-reach*.45);line(11,8,12+reach,8-reach*.45)
    })
    cat('laser','Jagd auf den Punkt',(_,t)=>{
      const x=round(cx+9+8*sin(t)),y=round(5+3*cos(t*2+.7))
      const p=round(2*sin(t-.7)),q=round(2+cos(t*2))
      sprite(7+p,q,side)
      sprite(4+p,q+4,['.########','#########','####..###','####..###'])
      tail(5+p,q+5,t*2,-1)
      line(11+p,q+4,16+p,3+y*.5)
      spark(x,y,2)
      for(let k=1;k<5;k++)dot(x-2*k*cos(t),y+k*sin(t*2))
    },8)
    cat('buckel','Katzenbuckel',(_,t)=>{
      const q=.5-.5*cos(t),x=cx-11
      for(let j=0;j<17;j++){
        const u=j/16,top=base-5-round(4*q*sin(u*PI))
        line(x+j,top,x+j,top+2)
      }
      for(const j of [0,2,13,16])line(x+j,base-4,x+j+(j<4?-1:2),base)
      sprite(x+16,base-7-round(2*q),side)
      tail(x,base-5,t*2,-1)
      for(let j=-1;j<=1;j++)line(cx+3*j-3,1,cx+4*j-3,round(2-2*q))
    })
    cat('baum','Kratzbaum',(_,t)=>{
      const x=cx-5,y=round(1+cos(t*2))
      sprite(x-6,0,['#############','.###########','....#####','....###.#','....##.##','....#.###','....###.#','....##.##','....#.###','....#####','.############'])
      line(x-5,1,x-9+4*sin(t),6)
      sprite(x-11+round(4*sin(t)),6,['.###','#####','.###'])
      sprite(x+6,y,['#...#','##.##','######','#.####','######','..####','..####','..####','..####'])
      for(const s of [-1,1])line(x+8,y+5,x+2,4+s*2+sin(t*3+s))
      tail(x+11,y+8,t*2)
    })
    cat('waesche','Katzenwäsche',(i,t)=>{
      const x=cx-3
      sprite(x-5,0,['#.........#','##.......##','###########','###########','##..###..##','###########','.####.####','..#######'])
      sprite(x-7,8,['..###########','.#####...#####','######...######'])
      const y=4+round(2*cos(2*t))
      line(x+7,10,x+10,y+2);line(x+8,10,x+11,y+2)
      sprite(x+8,y,['#.#.#','#####','#####','.###'])
      for(let k=0;k<3;k++) {
        const p=(i+8*k)%24/24
        sprite(3+k*3+sin(t+k),base-13*p,['.#','#.#','.#'])
      }
    })
    cat('surfen','Katzensurfer',(i,t)=>{
      const x=cx+round(3*sin(t)),y=round(1+cos(2*t))
      sprite(x-6,y,['.......#...#','.......##.##','.......#####','##########.#','###########','##...##','##...##'])
      tail(x-6,y+4,t*2,-1)
      line(x-11,y+7,x+10,y+7);line(x+10,y+7,x+12,y+5)
      for(let k=0;k<w;k++)dot(k,base-1+sin(t*3+k*.45))
      for(let k=0;k<3;k++){
        const p=(i+8*k)%24/24
        dot(x-10-10*p,base-2-4*sin(PI*p))
      }
    })
    cat('fenster','Vogel am Fenster',(_,t)=>{
      for(const s of [-1,1]) {
        line(cx+s*17,0,cx+s*17,base);line(cx+s*6,0,cx+s*6,base)
      }
      line(cx-17,0,cx+17,0);line(cx-19,base,cx+19,base)
      const x=round(cx+12*sin(t)),y=3+sin(t*2)
      for(const s of [-1,1])line(x,y,x+s*3,y+2*sin(t*4))
      const a=cx-4+round(2*sin(t-.3))
      sprite(a,base-6,['#......#','##....##','########','.######','..####','.######','########'])
      tail(a+8,base,t)
    },6)
    cat('miau','Miau!',(_,t)=>{
      const q=round(1+cos(2*t))
      sprite(2,1,face)
      sprite(5,7+q,['###','.#'])
      for(const s of [-1,1])line(12,5,14,5+s*round(2.5+1.5*sin(3*t+s)))
      sprite(cx-5,2+round(sin(t)),['#...#.###..###..#...#.##','##.##..#..#...#.#...#.##','#.#.#..#..#...#.#...#.##','#...#..#..#####.#...#.##','#...#..#..#...#.#...#','#...#..#..#...#.#...#.##','#...#.###.#...#..###..##'])
    })
    cat('spuren','Samtpfoten',(i,t)=>{
      const paw=['..#.#','.#...#','...#','..###','..###']
      for(let k=0;k<6;k++){
        const x=round(k*w/6-t*w/(6*PI))
        for(const a of [x,x+w])sprite(a,k%2?base-4:0,paw)
      }
    })
    cat('thron','König der Katzen',(i,t)=>{
      const y=round(.6+.6*sin(t)),tilt=round(1.5*cos(t))
      sprite(cx-5,4,['#.........#','##.......##','###########','##.#####.##','#####.#####','.#########','..#######'])
      sprite(cx-4+tilt,y,['#...#...#','##.###.##','.#######','.#######'])
      for(const s of [-1,1]) {
        const x=cx+s*8
        dot(cx+s*3,7)
        dot(cx+s*3+round(cos(t)),7,0)
        if(i===7||i===8)dot(cx+s*4,7,0)
        line(x,2,x,base);line(x,base,cx+s*13,base)
        sprite(x-1,2,['.#','###'])
        for(let j=0;j<2;j++)line(cx+s*5,7+j,cx+s*11,6+3*j+sin(t*2+s))
      }
      for(const s of [-1,1]){
        const u=cx+s*(16+2*cos(t)),v=4+2*sin(t*2+s)
        spark(u,v,1+round(.5+.5*cos(t*3+s)))
        dot(u-3*s,v+2)
      }
    },6)
  }
})()
