// demo moves used for checking without a camera
const B=(o)=>Object.assign({hip:[0,-.03,0],yaw:0,roll:0,cyaw:0,croll:0,lean:.04,head:0,hroll:0,nod:.03,hl:[.36,1.2,.22],hr:[-.36,1.2,.22],fl:[.2,0],fr:[-.2,0]},o);
const K=[[0,B({hip:[.04,-.05,0],roll:-.05,croll:.05,cyaw:.12,hl:[.38,1.3,.26],hr:[-.34,1.12,.2]})],[1,B({hip:[-.04,-.05,0],roll:.05,croll:-.05,cyaw:-.12,hl:[.34,1.12,.2],hr:[-.38,1.3,.26]})],
[1.55,B({hip:[.05,-.07,0],yaw:.2,cyaw:.45,croll:-.06,head:-.35,hr:[-.02,1.68,.34],hl:[.34,1.15,.1]})],[2,B({hip:[-.07,-.07,.02],yaw:-.18,roll:.05,cyaw:-.42,croll:.1,head:-.6,hr:[-.66,1.6,.16],hl:[.34,1.25,-.02]})],[2.35,B({hip:[-.08,-.08,.02],yaw:-.2,roll:.05,cyaw:-.5,croll:.12,head:-.55,hr:[-.72,1.28,.02],hl:[.32,1.28,0]})],
[3.4,B({hip:[-.05,-.07,0],yaw:-.2,cyaw:-.45,croll:.06,head:.35,hl:[.02,1.68,.34],hr:[-.34,1.15,.1]})],[4,B({hip:[.07,-.07,.02],yaw:.18,roll:-.05,cyaw:.42,croll:-.1,head:.6,hl:[.66,1.6,.16],hr:[-.34,1.25,-.02]})],[4.35,B({hip:[.08,-.08,.02],yaw:.2,roll:-.05,cyaw:.5,croll:-.12,head:.55,hl:[.72,1.28,.02],hr:[-.32,1.28,0]})],
[5.4,B({hip:[0,-.13,0],cyaw:.1,lean:.16,nod:.1,hr:[-.2,1.05,.34],hl:[.3,1.15,.2],fl:[.27,0],fr:[-.27,0]})],[6,B({hip:[.04,-.05,0],roll:-.04,croll:-.08,cyaw:-.1,lean:-.03,nod:-.12,head:-.25,hr:[-.36,2.08,.1],hl:[.36,1.2,.05],fl:[.29,0],fr:[-.29,0]})],
[7,B({hip:[-.02,-.11,0],lean:.1,hl:[.22,1.1,.34],hr:[-.34,1.5,.2],fl:[.3,0],fr:[-.3,0]})],[8,B({hip:[0,-.06,0],lean:-.05,nod:-.15,hl:[.42,2.05,.08],hr:[-.42,2.05,.08],fl:[.33,0],fr:[-.33,0]})],[8.6,B({hip:[0,-.07,0],lean:-.05,nod:-.12,hl:[.44,2.0,.08],hr:[-.44,2.0,.08],fl:[.33,0],fr:[-.33,0]})],
[10,B({hip:[-.1,-.08,0],yaw:-.25,roll:.12,cyaw:.05,croll:-.12,head:.55,hroll:-.08,hl:[.17,1.83,.12],hr:[-.36,1.02,.02],fl:[.33,0],fr:[-.31,0]})],[11,B({hip:[-.1,-.1,0],yaw:-.25,roll:.14,cyaw:.02,croll:-.14,head:.6,hroll:-.1,hl:[.17,1.83,.12],hr:[-.4,1.05,.02],fl:[.33,0],fr:[-.31,0]})],
[12,B({hip:[0,-.17,0],lean:.14,hl:[.12,1.42,.4],hr:[-.12,1.42,.4],fl:[.34,0],fr:[-.34,0]})],[12.6,B({hip:[0,-.1,0],lean:-.02,nod:-.08,hl:[.7,1.62,.1],hr:[-.7,1.62,.1],fl:[.34,0],fr:[-.34,0]})],[13.4,B({hip:[0,-.12,0],lean:0,hl:[.66,1.4,.1],hr:[-.66,1.4,.1],fl:[.34,0],fr:[-.34,0]})]];
const LOOP=16;K.push([15,B({hip:[-.03,-.06,0],roll:.04,croll:-.05,cyaw:-.1})]);
const mixv=(a,b,f)=>Array.isArray(a)?a.map((v,i)=>v+((b[i]??0)-v)*f):a+(b-a)*f;
function at(b){b=((b%LOOP)+LOOP)%LOOP;let i=K.length-1;while(i>0&&K[i][0]>b)i--;const A=K[i],C=K[(i+1)%K.length],t1=C[0]<=A[0]?C[0]+LOOP:C[0];let f=(b-A[0])/(t1-A[0]);f=f<0?0:f;const sp=t1-A[0]<.7;f=sp?f:Math.pow(f,1.15);f=f*f*f*(f*(f*6-15)+10);const o={};for(const k in A[1])o[k]=mixv(A[1][k],C[1][k],f);
 const bo=Math.pow(Math.abs(Math.cos(b*Math.PI)),1.5);o.hip=[o.hip[0],o.hip[1]-.022*bo,o.hip[2]];o.nod+=.05*bo;return o}
export { at };
