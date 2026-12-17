// Deterministic environment layers for the skill stage. Geometry uses screen
// coordinates and a normalized timeline, independent of frame rate and skip.
const SkillNature = (() => {
  const {sin,cos,abs,PI}=Math, tau=2*PI;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const loop=n=>n-Math.floor(n);
  const ease=t=>1-(1-clamp(t))**3;
  const noise=(seed,i)=>loop(sin((seed%8191)*11+i*173.34)*43758.55);
  function ramp(gradient,...colors){
    colors.forEach((value,i)=>gradient.addColorStop(i/(colors.length-1),value));
    return gradient;
  }
  function glow(c,x,y,r,color){
    c.fillStyle=ramp(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00');
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function dot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);
    c.fillStyle=color;c.fill();
  }
  function stroke(c,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function shard(c,x,y,length,halfWidth,angle,light,shadow){
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.moveTo(0,-length);c.lineTo(halfWidth,0);c.lineTo(0,length*.66);
    c.fillStyle=light;c.fill();
    c.beginPath();c.moveTo(0,-length);c.lineTo(-halfWidth,0);c.lineTo(0,length*.66);
    c.fillStyle=shadow;c.fill();c.restore();
  }
  function petal(c,x,y,s,a,depth,color){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s*depth);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-.62,-.65,-.25,-1.22,-.07,-1.02);
    c.lineTo(.015,-.88);c.lineTo(.105,-1.04);
    c.bezierCurveTo(.43,-1.14,.57,-.42,0,0);
    c.fillStyle=color;c.fill();c.restore();
  }
  function blossom(c,x,y,s,a){
    for(let i=0;i<5;i++)petal(c,x,y,s,a+i*tau/5,.91,i%2?'#fba7c9':'#ffd7de');
    dot(c,x,y,s*.38,'#db4d7b');
    dot(c,x,y,s*.19,'#ffe7ab');
  }
  function bloom({ctx:c,w,h,t,x,y,r,accent,seed,tall}){
    const u=ease(4*t);
    glow(c,x-r*.47,y-r*.62,r*1.64,'#ff458955');
    // The branches enter from offstage. Blossoms open from base to tip.
    c.save();
    c.translate(Math.min(x-r*(tall?1.14:1.36),r*.42),y-r*(tall ? .736 : .61));
    c.rotate(.07*sin(t*5));c.scale(r,r);
    c.beginPath();c.moveTo(-.87,.34);c.quadraticCurveTo(-.16,.18,.21,.07);
    c.lineTo(.03,-.55);c.lineTo(.28,.02);c.lineTo(.75,-.12);
    c.lineTo(1.44,.02);c.lineTo(.75,-.07);c.lineTo(.5,.035);
    c.lineTo(.76,.36);c.lineTo(.44,.05);c.lineTo(-.8,.52);
    c.fillStyle='#380f30';c.fill();stroke(c,'#fd9aa767',.006);
    for(let i=0;i<17;i++){
      const k=i/17, n=noise(seed,i);
      blossom(c,k*1.66-.21,.21-.33*sin(k*2.5)+n*.15,
        (.04+.064*n)*ease(5*t+.35-k),n*5+t*.38);
    }
    blossom(c,.03,-.41,.14*u,t*.3);
    blossom(c,.67,.27,.097*u,-t*.18);
    c.restore();
    // Silk filaments wrap around the focal point, then break up into petals.
    c.save();c.translate(x,y);c.rotate(-.4);c.scale(1,.6);
    for(let j=0;j<7;j++){
      const a=t*1.9+j*.042;
      c.beginPath();c.ellipse(0,0,r*(1.53+j*.035),r*(1.18-j*.03),0,a,a+4.52);
      stroke(c,j===3?'#ffdce36c':'#ff91bb32',r*(j%3?.003:.014));
    }
    c.restore();
    for(let i=0;i<65;i++){
      const n=noise(seed,2*i), f=noise(seed,2*i+1), k=loop(n+t*(.31+f*.22));
      const px=k*(w+r)-r*.5,py=(.04+f)*h+r*(.19*sin(k*6+f*8)-k*.57);
      const s=r*(.015+.077*n*n);
      c.globalAlpha=(.4+.55*f)*clamp(Math.min(k,1-k)*15)*(.35+.65*u);
      petal(c,px,py,s,k*11+n*12,.13+.89*abs(sin(f*8+t*8)),i%3?i%2?'#fff0e8':'#fd779f':accent);
    }
    c.globalAlpha=1;
  }
  function tide({ctx:c,w,h,t,x,y,r,accent,seed,tall}){
    const mx=x-r*(tall ? .4 : .47),my=y-r*(tall ? .81 : .57)+r*.08*(1-ease(2.1*t));
    const radius=r*(.26+.047*ease(4*t)),horizon=y+r*.47;
    glow(c,mx,my,r*1.74,'#4b7aed66');
    glow(c,mx,my,r*.71,accent+'57');
    for(let i=0;i<60;i++){
      const n=noise(seed,i);
      dot(c,n*w,noise(seed,i+60)*horizon,r*(.0015+.003*n),
        i%3?'#b5edff83':'#fff8f5bb');
    }
    c.save();
    c.beginPath();c.arc(mx,my,radius,0,tau);
    c.fillStyle=ramp(c.createLinearGradient(0,my-radius,0,my+radius),
      '#fff5d2f5','#ccdffff0','#adaae98c');
    c.fill();stroke(c,'#fffada',r*.004);c.clip();
    for(let i=0;i<27;i++){
      const px=(noise(seed,i)*2-1)*radius,py=(noise(seed,i+50)*2-1)*radius;
      dot(c,mx+px,my+py,radius*(.03+noise(seed,i+16)*.22),'#5741a315');
    }
    c.restore();
    for(let i=0;i<5;i++){
      const px=mx+(.3*t-1+noise(seed,i)*1.92)*r,py=my+(.38-.64*noise(seed,i+7))*r;
      c.beginPath();c.moveTo(px-r*.62,py);c.quadraticCurveTo(px,py-r*.055,px+.72*r,py);
      c.fillStyle='#b9dcff58';c.fill();
    }
    const water=ramp(c.createLinearGradient(0,horizon,0,h),'#65c6ed88','#2a5699ab','#11183deb');
    c.fillStyle=water;c.fillRect(0,horizon,w,h-horizon);
    for(let i=0;i<7;i++){
      const shade=i/7;
      const y0=horizon+(h-horizon)*shade**1.3;
      const amp=r*(.01+.062*shade);
      c.beginPath();c.moveTo(0,y0);
      for(let j=0;j<=54;j++){
        const px=j*w/54,a=px/r;
        c.lineTo(px,y0+amp*(sin(a*4.1+2*i-t*5)+.55*sin(a*7.5+t*7-i)+.18*cos(a*13-t*4)));
      }
      stroke(c,'#98e7ff8a',r*.004);
      c.lineTo(w,h);c.lineTo(0,h);c.fillStyle='#11174940';c.fill();
    }
    for(let i=0;i<70;i++){
      const n=noise(seed,i),d=loop(noise(seed,i+70)+.2*t);
      const px=mx+r*(n-.5)*(.23+d*.86)+r*.053*sin(d*28-5*t);
      const py=horizon+(h-horizon)*d;
      c.beginPath();c.moveTo(px,py);c.lineTo(px+r*(.015+n*.22),py);
      stroke(c,i%3?'#bceeff8c':'#fff8eaba',.7+r*d*.006);
    }
    for(let i=0;i<18;i++){
      const d=loop(noise(seed+4,i)-t*.45);
      c.beginPath();c.arc(noise(seed,i)*w,d*h,r*(.009+.019*noise(seed+1,i)),0,tau);
      stroke(c,'#d2efff5a',.9);
    }
  }
  function frost({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,y,r*1.71,'#4bcef44e');
    c.save();c.translate(x,y);c.rotate(t*.51-.35);
    const s=r*(.74+.32*ease(3.2*t));
    c.scale(s,s);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.beginPath();c.moveTo(0,.24);c.lineTo(0,1.14);
      for(const v of [-1,1]){
        c.moveTo(0,.72);c.lineTo(v*.205,.88);
        c.moveTo(0,.85);c.lineTo(v*.102,.956);
        c.moveTo(0,.55);c.lineTo(v*.32,.73);c.lineTo(v*.48,.58);
        c.moveTo(0,.48);c.lineTo(v*.19,.34);c.lineTo(v*.31,.34);
      }
      stroke(c,'#69d2ff42',.035);
      stroke(c,'#e1faff94',.006);
      shard(c,0,1.09,.083,.04,0,'#ddfeffe6','#79c6ff8d');
      shard(c,.42,.73,.25,.064,-PI/6,accent+'82','#7fe6ff53');
    }
    c.restore();
    // Sharp prismatic facets travel outward along the snowflake's rays.
    for(let i=0;i<50;i++){
      const m=noise(seed,i),a=noise(seed,i+51)*tau+t*.09;
      const d=loop(noise(seed,i+12)+t*.56);
      const px=x+sin(a)*r*(.47+1.52*d),py=y+cos(a)*r*(.47+1.52*d);
      const s=r*(.014+.133*m*m);
      c.globalAlpha=sin(PI*d);
      shard(c,px,py,s,s*.36*(.35+abs(sin(7*t+i))),-a,'#c6f8ffb7',accent+'6d');
    }
    c.globalAlpha=1;
    for(let i=0;i<29;i++){
      const k=loop(noise(seed,i+94)+.29*t);
      dot(c,w*noise(seed,i+3)+r*.075*sin(t*5+i),h*k,r*(.003+.007*noise(seed,i)),'#e1f6ffb9');
    }
  }
  function flame({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,h,r*1.84,'#ff380395');
    glow(c,x-r,y,r,'#ff872c46');
    // Separate, folded tongues of fire lean in the direction of the rush.
    for(let i=0;i<24;i++){
      const n=noise(seed,i),f=noise(seed,i+42),k=loop(n+t*.85);
      const px=(i/22-.05)*w,py=h+r*.15;
      const length=(.34+.74*f)*r*(1.32+sin(PI*k)*.55);
      const width=(.05+.19*n)*r;
      const bend=sin(k*tau+i*5)*.19*r;
      const rise=py-length;
      c.beginPath();c.moveTo(px-width,py);
      c.bezierCurveTo(px-width+2*bend,py-length*.48,px-width*.92,rise+length*.42,px+r*.28+bend,rise);
      c.bezierCurveTo(px+r*.03,rise+length*.37,px+bend,rise+length*.8,px+width*1.54,rise+length*.49);
      c.quadraticCurveTo(px+width*.8,rise+length*.73,px+width,py);
      c.fillStyle=ramp(c.createLinearGradient(0,rise,0,py),'#f42e0f32','#ff501da6','#ffc15e');
      c.fill();stroke(c,i%2?'#ffb44176':'#f9371438',r*.004);
    }
    for(let i=0;i<77;i++){
      const n=noise(seed,i),m=noise(seed,i+77),k=loop(n+t*(.5+m*.5));
      const px=m*w+r*(k*.5+.06*sin(k*13+i)),py=h*(1-k);
      c.globalAlpha=sin(k*PI);
      shard(c,px,py,r*(.006+.044*n*n),r*.006,.3+.27*sin(i+7*t),'#ffdfa3',i%2?'#ff8f39':accent);
    }
    c.globalAlpha=1;
  }
  function thunder({ctx:c,w,h,t,x,y,r,accent,seed}){
    const rush=ease(t*4.2);
    glow(c,x,y,r*1.54,'#7562ed72');
    c.save();c.translate(x,y);
    const limit=Math.hypot(w,h);
    for(let i=0;i<84;i++){
      const angle=i*2.4+noise(seed,i)*.08;
      const d=loop(noise(seed,i+21)+t*.77);
      const inner=r*(.72+d*1.3);
      c.beginPath();c.moveTo(cos(angle)*inner,sin(angle)*inner);
      c.lineTo(cos(angle+.007)*limit,sin(angle+.007)*limit);
      c.lineTo(cos(angle)*limit,sin(angle)*limit);
      c.fillStyle=i%3?'#b795ff2e':'#fff1b369';c.fill();
    }
    c.rotate(.18*t);
    // Stable topology avoids random full-screen flashes from frame to frame.
    for(let i=0;i<7;i++){
      c.rotate(tau/7);
      const offset=noise(seed,i)*.42;
      c.beginPath();c.moveTo(0,r*(.31+offset));
      for(let j=0;j<16;j++){
        const d=r*(.36+offset+j*.114*rush);
        const dx=r*((noise(seed+17*i,j)-.5)*.32+sin(t*9+j+i)*.047);
        c.lineTo(dx,d);
        if(j%5===3){
          c.lineTo(dx-r*.18,d+r*.17);
          c.lineTo(dx-r*.114,d+r*.185);
          c.lineTo(dx-r*.25,d+r*.32);
          c.moveTo(dx,d);
        }
      }
      c.lineJoin='round';
      c.lineCap='round';
      const power=.69+.28*cos(i*2+t*8);
      stroke(c,'#9273ff38',r*.072*power);
      stroke(c,i%2?accent+'b3':'#ffd788ae',r*.021*power);
      stroke(c,'#ffffebe6',r*.008*power);
      glow(c,0,r*(.31+offset),r*.15,'#fbd0ff5c');
      const d=r*(.59+offset+loop(t*.77+i*.3)*1.56);
      shard(c,0,d,r*.065,r*.01,.4,'#ffefb9','#fcfcf8');
    }
    c.beginPath();c.arc(0,0,r*(.48+.16*rush),-t*4-.92,PI*1.23-t*4);
    stroke(c,'#ffcd7a54',r*.008);
    c.restore();
  }
  function gust({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,y,r*1.76,'#43e5cb45');
    const fill=ramp(c.createLinearGradient(0,0,w*.73,0),accent+'0a','#95ffe896','#99e7ff14');
    for(let band=0;band<3;band++){
      const k=band-1;
      const center=y+r*(k*.8+.13*sin(4*t+band));
      for(let j=0;j<5;j++){
        const mid=center+r*(j-2)*.075;
        const end=mid-r*(.71+.18*sin(6*t+j*.4));
        const px=x+r*.35*cos(t*4+band);
        c.beginPath();c.moveTo(-r,mid+r*.24);
        c.bezierCurveTo(px-r*.25,mid-r*1.27,px,mid+r*1.49,w+r,end);
        if(!j){
          c.bezierCurveTo(px,mid+r*1.53,px-r*.25,mid-r*1.03,-r,mid+r*.24);
          c.fillStyle=fill;c.fill();
        }
        stroke(c,j===1?accent+'ab':'#dcfff955',r*(j===1 ? .007 : .003));
      }
    }
    // Curved feather vanes, with a pale central rachis and a split tip.
    for(let i=0;i<22;i++){
      const n=noise(seed,i),d=loop(n+t*.79);
      const px=d*(w+r)-r*.5,py=noise(seed,i+74)*h+r*(.19*sin(d*7+i)-d*.45+.25);
      const s=r*(.025+.114*noise(seed,i+33));
      c.save();c.translate(px,py);c.rotate(.47*sin(d*7+i)-.32);
      c.scale(s,s*(.25+abs(sin(d*8+i))));c.globalAlpha=.72;
      c.beginPath();c.moveTo(-1,.36);c.bezierCurveTo(-.67,-.18,.27,-.63,1,-.28);
      c.quadraticCurveTo(.72,-.04,.33,.03);c.lineTo(.1,-.04);c.lineTo(.2,.07);
      c.quadraticCurveTo(-.34,.09,-1,.36);c.fillStyle=i%3?'#ddfff2':accent;c.fill();
      c.beginPath();c.moveTo(-1.23,.53);c.quadraticCurveTo(-.48,-.12,.81,-.245);
      stroke(c,'#88d8d4',.052);c.restore();
    }
  }
  return {bloom,tide,frost,flame,thunder,gust};
})();
