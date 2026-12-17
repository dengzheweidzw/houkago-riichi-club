// Time is normalised by the cut-in player. All geometry is local to a 300-unit
// radius, so the same choreography works in a tall or a wide viewport.
const SkillMagic = (() => {
  const {PI, sin, cos, max, min, abs, floor} = Math, tau = 2 * PI;
  const frac = n => n - floor(n);
  const sample = (seed,n) => frac(sin((seed % 65521) * .119 + n * 71.07) * 8751.31);
  const enter = t => 1 - Math.pow(max(0,1 - t * 4),3);
  function stage({ctx:c,x,y,r},rotation=0){
    c.translate(x,y);
    c.scale(r/300,r/300);
    c.rotate(rotation);
    c.lineJoin='round';
    return c;
  }
  function ring(c,r,stroke,width=1,a=0,b=tau){
    c.beginPath(); c.arc(0,0,r,a,b);
    c.strokeStyle=stroke; c.lineWidth=width; c.stroke();
  }
  function halo(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function diamond(c,x,y,r,color){
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(x-r*.85,y); c.lineTo(x-r*.16,y-r*.16);
    c.lineTo(x,y-r*1.4); c.lineTo(x+r*.16,y-r*.16);
    c.lineTo(x+r*.85,y); c.lineTo(x+r*.16,y+r*.16);
    c.lineTo(x,y+r*1.4); c.lineTo(x-r*.16,y+r*.16);
    c.fill();
  }
  function marks(c,count,rad,len,thick,color,offset=0){
    c.save(); c.rotate(offset); c.fillStyle=color;
    for(let i=0;i<count;i++){
      c.fillRect(-thick*.5,-rad,thick,len);
      c.rotate(tau/count);
    }
    c.restore();
  }
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  function time(f){
    const {t,seed}=f, q=enter(t);
    const c=stage(f,-.06-.18*t+.34*(1-q));
    const zoom=.8+.18*q+.03*t;
    c.scale(zoom,zoom);
    halo(c,0,0,405,'#66d7ff46');
    ring(c,353,'#ddab6875',1);
    ring(c,332,'#a7fff45c',1);
    marks(c,96,335,4,2,'#fffac765',-t);
    ring(c,313,'#bb701776',10);
    ring(c,315,'#ffe395c0',2.5);
    ring(c,308,'#ffe39599');
    marks(c,120,304,7,1.6,'#fae6ae85');
    marks(c,12,305,17,3.5,'#fffbd3bc');
    ring(c,244,'#ffda8590',1.4);
    ring(c,236,'#ffe4b66e',3.2);
    ring(c,220,'#ffd57835');
    c.fillStyle='#fff3c5ba'; c.font='28px Georgia,serif';
    c.textAlign='center'; c.textBaseline='middle';
    c.save();
    for(let i=0;i<12;i++){
      c.fillText(roman[i],0,-267);
      diamond(c,0,-238,6,'#fff5b6ce');
      c.rotate(PI/6);
    }
    c.restore();
    for(let i=0;i<3;i++){
      const angle=tau*(i/3)+t*1.7;
      ring(c,332,'#a2faff91',2.5,angle-.85,angle);
      diamond(c,332*cos(angle),332*sin(angle),10,'#c9ffffe8');
    }
    const rotation = .26*(seed%18)-tau*(.39*q+.78*t+.05*sin(t*5));
    for(const [a,len,width,color] of [[rotation/5+1.7,174,7,'#ffdb8ae0'],[rotation,269,4,'#bbffffdc']]){
      c.save(); c.rotate(a);
      c.fillStyle=color;
      c.beginPath(); c.moveTo(0,49); c.lineTo(width,3); c.lineTo(width*.58,-len+29);
      c.lineTo(width*1.7,-len+33); c.lineTo(0,-len);
      c.lineTo(-width*1.7,-len+33); c.lineTo(-width*.58,-len+29); c.lineTo(-width,3);
      c.closePath(); c.fill(); c.restore();
    }
    ring(c,19,'#ffedbaad',4); ring(c,9,'#bdffffdd',8);
  }

  function vision(f){
    const {t,seed,ctx:c,w,h}=f, q=enter(t);
    // Streaks of encoded numbers, drifting at different depths behind the reticle.
    const step=max(23,f.r/10);
    c.fillStyle='#50c6ff27';
    for(let i=0;i<w;i+=step)c.fillRect(i,0,.6,h);
    for(let j=0;j<h;j+=step)c.fillRect(0,j,w,.6);
    c.font='bold '+max(11,step*.4)+'px monospace';
    for(let i=0;i<14;i++){
      const xx=sample(seed,13*i+3)*w;
      const yy=frac(sample(seed,i+4)+t*(.5+.55*sample(seed,i)))*(h+step*4)-step*4;
      c.fillStyle='#54d5ff4a';
      for(let j=0;j<5;j++){
        const code=((i*1453+j*789+floor(6*t)*71+seed)>>>0).toString(2);
        c.fillText(code.slice(-5),xx,yy+j*step*.68);
      }
    }
    stage(f);
    halo(c,0,0,389,'#2783ff59');
    const aperture=245+85*(1-q)-18*t;
    ring(c,aperture,'#77e4ff85',2);
    marks(c,84,aperture+10,6,1.8,'#9cfdff99',t*.8);
    for(let i=0;i<4;i++){
      const a=i*PI/2+.18+.15*sin(t*6), b=i*PI/2-.88*t;
      ring(c,aperture+24,'#53bbff95',8,a,a+.68);
      ring(c,aperture+24,'#f3ffffaf',8,a+.7,a+.78);
      ring(c,aperture-15,'#86faff91',2,b,b+1.2);
      c.save();c.rotate(i*PI/2);
      c.fillStyle='#abffffc2'; c.fillRect(-1,-aperture-41,2,66);
      c.fillStyle='#6fe6ffa8'; c.fillRect(-200,-200,35,4); c.fillRect(-200,-200,4,35);
      c.restore();
    }
    c.save();
    c.rotate(-.29);
    const scan=-370+t*795, band=c.createLinearGradient(0,scan-97,0,scan);
    band.addColorStop(0,'#01dfff00');band.addColorStop(1,'#37edff45');
    c.fillStyle=band; c.fillRect(-720,scan-97,1440,97);
    c.fillStyle='#91f5ffbc'; c.fillRect(-720,scan,1440,1.7);
    c.restore();
  }

  function wheelTile(c,index){
    c.fillStyle='#df941ba8'; c.fillRect(-21,-27,45,60);
    c.fillStyle='#ffedabdd'; c.fillRect(-23,-30,45,60);
    c.fillStyle='#6d2708'; c.fillRect(-19,-26,37,52);
    if(index%3===0){
      c.strokeStyle='#ffe4a6'; c.lineWidth=2.5;
      c.strokeRect(-13,-6,25,14); c.fillStyle='#ffce6b';c.fillRect(-2,-19,3.5,38);
    } else if(index%3===1) {
      ring(c,13,'#ffdb74',2.5); ring(c,9,'#ef9960',2);
      diamond(c,0,0,5,'#fff3a3');
    } else {
      c.fillStyle='#f2cc6d';
      for(const d of [-1,1]){
        c.fillRect(d*9-2,-15,4,31);c.fillRect(d*9-4,-3,8,5);
      }
      c.fillStyle='#ffefc0';c.fillRect(-2,-20,4,40);c.fillRect(-4,-4,8,6);
    }
  }
  function fortune(f){
    const {seed,t}=f,q=enter(t);
    const c=stage(f);
    halo(c,0,0,500,'#f997285c');
    c.save();c.rotate(t*.17);
    const rays=c.createRadialGradient(0,0,110,0,0,690);
    rays.addColorStop(0,'#ffdf7a00'); rays.addColorStop(.36,'#ffbf4430'); rays.addColorStop(1,'#fcb94e00');
    c.fillStyle=rays;
    for(let i=0;i<58;i++){
      c.rotate(tau/58);
      const breadth=6+sample(seed,i)*26;
      c.beginPath();c.moveTo(-1,-125); c.lineTo(breadth,-690); c.lineTo(-12,-690); c.fill();
    }
    c.restore();
    const radius=289-(1-q)*104+sin(t*5)*7;
    ring(c,radius,'#efb33952',45);ring(c,radius-33,'#ffd58e9a',1.5);
    ring(c,radius+33,'#ffebafb5',2);ring(c,radius+39,'#ffcb588e');
    c.rotate(-(1-q)*.62+t*.46);
    for(let i=0;i<10;i++){
      c.rotate(tau/10);
      c.save();c.translate(0,-radius);
      c.rotate(.12*sin(i+t*6));
      c.scale(.24+.76*abs(cos(i*.56+t*3)),1);
      wheelTile(c,(seed+i)>>>0);c.restore();
      const angle=.1*PI;
      const xx=sin(angle)*radius, yy=-cos(angle)*radius;
      halo(c,xx,yy,28,'#ffce4fb9');
      diamond(c,xx,yy,7+5*abs(sin(t*8+i)),'#fff8bded');
    }
  }

  function ward(f){
    const {seed,t}=f,q=enter(t);
    const c=stage(f,-.48*(1-q)+.13*t);
    const radius=275+(1-q)*115;
    halo(c,0,0,455,'#fb234540');
    ring(c,radius,'#e9223b8a',18);ring(c,radius+10,'#ffd090bc',2);
    ring(c,radius+18,'#ff595a91',2);ring(c,radius-13,'#ffb988cf',2);
    marks(c,84,radius+8,16,3,'#ffb38388',-t*.24);
    c.save();c.rotate(-.32*t);
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(0,-radius);
      for(let i=1;i<=3;i++)c.lineTo(sin(i*tau/3)*radius,-cos(i*tau/3)*radius);
      c.strokeStyle='#f0264485';c.lineWidth=9;c.stroke();
      c.strokeStyle='#ffd1a6ac';c.lineWidth=1.7;c.stroke();
      c.rotate(PI/3);
    }
    c.restore();
    ring(c,radius*.48,'#ff613478',4);ring(c,radius*.45,'#ffbd9d85',1.5);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.save();c.translate(0,-radius-13*sin(t*6+i));
      c.rotate(sin(i*2+t*5)*.13);
      c.fillStyle='#ffe9bde3';c.fillRect(-18,-51,36,106);
      c.strokeStyle='#ad142b';c.lineWidth=1.4;c.strokeRect(-14,-47,28,98);
      c.fillStyle='#b52a2a';
      c.fillRect(-8,-38,16,3);c.fillRect(-6,-32,12,2);
      c.beginPath();c.moveTo(0,-28);c.lineTo(-10,-17);c.lineTo(8,-12);c.lineTo(-8,6);
      c.lineTo(9,1);c.lineTo(-8,25);c.lineTo(8,20);c.stroke();
      c.fillRect(-1,-40,2,67);c.strokeRect(-7,30,14,14);
      c.fillRect((seed+i)%2?-5:2,32,3,10); c.restore();
    }
    for(let i=0;i<24;i++){
      const u=frac(sample(seed,i)+t*.35);
      c.fillStyle='#ff7858a1';
      c.fillRect(-430+sample(seed,i+22)*935,490-u*1040,2,7+22*sample(seed,i+59));
    }
  }

  function orbit(f){
    const {ctx:c,t,w,h,seed,accent}=f;
    for(let i=0;i<116;i++){
      const sx=sample(seed,2*i)*w, sy=sample(seed,2*i+1)*h;
      const pulse=.72+.28*sin(t*8+i);
      if(i%8===0)diamond(c,sx,sy,(3+sample(seed,i)*6)*pulse,'#fff5f0c0');
      else{c.fillStyle=i%3?'#ccedffbe':'#ffd5ddbc';c.fillRect(sx,sy,2*pulse,2*pulse);}
    }
    stage(f,-.42);
    halo(c,-90,50,490,'#7f4af65c');halo(c,62,106,330,'#1769ff70');
    for(let i=0;i<5;i++){
      const radius=230+i*71, yRatio=.42+i*.055;
      const a=(i*2.38+t*2.86+.56*enter(t)+sample(seed,i)*.69);
      c.rotate(.13);
      c.save();c.scale(1,yRatio);
      ring(c,radius,'#aba0ff60',2);
      ring(c,radius,'#bcceff99',4,a-1.03,a);
      ring(c,radius,'#ffead777',9,a-.26,a);
      c.restore();
      const xx=radius*cos(a),yy=yRatio*radius*sin(a);
      halo(c,xx,yy,69,i%2?accent+'c0':'#71c2fff1');
      diamond(c,xx,yy,16-i,'#fff8dc');
    }
    for(let i=0;i<7;i++){
      const xx=-860+1750*frac(sample(seed,i+26)+t*.82),yy=-540+sample(seed,i+83)*1050;
      const g=c.createLinearGradient(xx-188,yy,xx,yy);
      g.addColorStop(0,'#a586ff00');g.addColorStop(1,'#fffbdabe');
      c.fillStyle=g;c.fillRect(xx-188,yy,188,2);
      diamond(c,xx,yy,6,'#f4ffff');
    }
  }

  function ink(f){
    const {t,seed,accent}=f;
    const c=stage(f,-.23+t*.09);
    const sweep=1-Math.pow(1-min(1,t*1.75),3);
    halo(c,-16,0,460,'#a2d9ea45');
    // Vary the thickness and radius along an open brush stroke. Dry bristles
    // at the outside of the spiral leave irregular unpainted strips.
    const start=-PI*.77;
    c.fillStyle='#0b101edf';
    c.beginPath();
    for(let i=0;i<=120;i++){
      const p=i<60?1:-1, u=i<60?i/60:(120-i)/60;
      const a=start+tau*u*sweep*.96;
      const taper=Math.pow(1-u,.55)*min(1,u*14);
      const radius=282-58*u+8*sin(3*a)+p*taper*(62+9*sin(5*a)+4*sin(15*a));
      c.lineTo(radius*cos(a),radius*sin(a));
    }
    c.fill();
    c.lineCap='round';
    for(let i=1;i<17;i++){
      const depth=i%2?1:-1;
      const offset=depth*(22+sample(seed,i)*32);
      const length=(.76+sample(seed,i+40)*.21)*sweep*tau;
      c.beginPath();
      for(let j=0;j<=45;j++){
        const u=j/45, a=start+length*u;
        const radius=282-58*u+offset*(1.1-u*.59)+9*sin(3*a+i*.28);
        c.lineTo(radius*cos(a),radius*sin(a));
      }
      c.strokeStyle=i%4===1?'#dfffff8a':i%4===3?accent+'8a':'#151627be';
      c.lineWidth=1.1+sample(seed,i+80)*5;c.stroke();
    }
    for(let i=0;i<85;i++){
      const u=sample(seed,2*i),a=start+tau*u;
      if(u>sweep)continue;
      const v=t-u*.25, radius=253+sample(seed,i+47)*(90+224*v);
      const xx=cos(a)*radius,yy=sin(a)*radius;
      const size=1+Math.pow(sample(seed,i+75),5)*16;
      c.fillStyle=i%7===0?'#ff6b5aae':i%4===0?'#d3fffba1':'#080c1dd9';
      c.beginPath();c.ellipse(xx,yy,size*(1.9-v*.56),size*.81,a,0,tau);c.fill();
    }
    c.rotate(-.27);
    c.fillStyle='#fe6151b0';
    c.beginPath();c.moveTo(-585,167);
    c.quadraticCurveTo(-274,179,195,105);c.quadraticCurveTo(-155,191,-585,167);c.fill();
  }

  return {time,vision,fortune,ward,orbit,ink};
})();
