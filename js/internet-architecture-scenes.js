// Rack SVG choreography and projected Canvas topology adapted from the supplied architecture scene.
(() => {
  'use strict';

  function createRack(rack) {
    const config = [
      { id: "base", y: 485, t: 0.48, end: 1.51, mt: [1.79, 2.38, 2.97, 3.56], dt: 0.48 },
      { id: "route", y: 341, t: 4.48, end: 5.48, mt: [5.78, 6.31, 6.84, 7.37, 7.9], dt: 0.43 },
      { id: "service", y: 197, t: 8.77, end: 9.67, mt: [9.98, 10.59, 11.2, 11.81], dt: 0.48 }
    ];
    const clamp=v=>Math.min(1,Math.max(0,v)), smooth=v=>{v=clamp(v); return v*v*(3-2*v)}, progress=(t,a,b)=>clamp((t-a)/(b-a));
    const by=id=>rack.querySelector("#"+id),op=(el,x)=>el.setAttribute("opacity",x),mv=(el,y)=>el.setAttribute("transform","translate(0,"+y+")");
    const net=rack.querySelector("#seed-stack-topology"), bg=[...net.querySelectorAll(".topo-base")],route=net.querySelector(".topo-route path"), halos=[...net.querySelectorAll(".topo-service circle")],len=route.getTotalLength();
    route.setAttribute("stroke-dasharray",len);
    const frame=(time)=>{
     let t=Math.max(0,Number(time)||0);
     config.forEach(s=>{
       let board=by("board-"+s.id),u=progress(t,s.t,s.end),guide=by("guide-"+s.id);
       let from=157-s.y-90;
       mv(board,from*(1-smooth(u)));op(board,t>=s.t?1:0);op(guide,.65*Math.sin(Math.PI*u));
       s.mt.forEach((m,i)=>{
         const part=by("part-"+s.id+"-"+i),p=progress(t,m,m+s.dt);
         // A short hold above the socket precedes the last, firm mechanical seating.
         let dy=p<=.27?-53+5*smooth(p/.27):-48*(1-smooth((p-.27)/.73));
         mv(part,dy);op(part,t>=m?smooth(Math.min(1,p*6)):0);
       })
     });
     const b=config[0],r=config[1],s=config[2];
     let baseLevel=.28;
     b.mt.forEach(v=>{baseLevel+=.18*smooth(progress(t,v+.21,v+b.dt))});bg.forEach(e=>op(e,baseLevel));
     let a=0;r.mt.forEach(v=>a+=.2*smooth(progress(t,v+.14,v+r.dt)));op(route,a>0?1:0);route.setAttribute("stroke-dashoffset",len*(1-a));
     halos.forEach((e,i)=>op(e,smooth(progress(t,s.mt[i]+.18,s.mt[i]+s.dt))));
    };
    const sceneTimes=[0,2.038,4.576,6.804,9.96,12];
    const diagramTimes=[0,.48,4.48,8.77,12.50,14];
    return (time)=>{
     const t=Math.min(sceneTimes[sceneTimes.length-1],Math.max(0,Number(time)||0));
     let i=0;
     while(i<sceneTimes.length-2 && t>=sceneTimes[i+1])i++;
     const p=(t-sceneTimes[i])/(sceneTimes[i+1]-sceneTimes[i]);
     frame(diagramTimes[i]+(diagramTimes[i+1]-diagramTimes[i])*p);
    };
  }

  function createTopology(layer) {
    const canvas = layer.querySelector('canvas');
    const labels = layer.querySelector('svg');
    const svgNS = 'http://www.w3.org/2000/svg';
    let ctx=canvas.getContext('2d',{alpha:false});
    const background=document.createElement('canvas');
    let points=[], lastTime=0, lastFrame=-1, pixelScale=1, scaleDirty=true;
    const texts=new Map();
    function captionOnFace(name){
     let text=texts.get(name);
     if(!text){
      text=document.createElementNS(svgNS,'text');
      text.textContent=name;
      text.setAttribute('x','62');text.setAttribute('y','89');
      text.setAttribute('text-anchor','middle');
      text.setAttribute('font-family','Segoe UI, Arial, sans-serif');
      text.setAttribute('font-weight','700');text.setAttribute('font-size',name==='Blockchain'?'20.3':'26');
      text.setAttribute('fill','#103d58');
      labels.appendChild(text);texts.set(name,text);
     }
     const m=ctx.getTransform();
     text.setAttribute('transform','matrix('+[m.a,m.b,m.c,m.d,m.e,m.f].map(v=>v/pixelScale).join(' ')+')');
     text.setAttribute('opacity',ctx.globalAlpha);
     text.style.visibility='visible';
    }
    const {edges,nodes}={"nodes":[{"x":0.77983,"y":0.0,"color":"amber","shape":"network"},{"x":0.816476,"y":0.014688,"color":"amber","shape":"network"},{"x":0.745822,"y":0.016562,"color":"amber","shape":"network"},{"x":0.782762,"y":0.05375,"color":"amber","shape":"router"},{"x":0.7382,"y":0.05875,"color":"amber","shape":"network"},{"x":0.82703,"y":0.059375,"color":"amber","shape":"network"},{"x":0.576077,"y":0.06375,"color":"red","shape":"network"},{"x":0.54207,"y":0.07125,"color":"red","shape":"network"},{"x":0.606567,"y":0.084375,"color":"red","shape":"network"},{"x":0.92319,"y":0.10375,"color":"amber","shape":"network"},{"x":0.524773,"y":0.105,"color":"red","shape":"network"},{"x":0.699208,"y":0.107188,"color":"green","shape":"network"},{"x":0.391381,"y":0.116562,"color":"green","shape":"network"},{"x":0.882146,"y":0.11875,"color":"amber","shape":"network"},{"x":0.568748,"y":0.12,"color":"red","shape":"router"},{"x":0.359425,"y":0.125938,"color":"green","shape":"network"},{"x":0.611258,"y":0.129375,"color":"red","shape":"network"},{"x":0.956025,"y":0.13,"color":"amber","shape":"network"},{"x":0.145119,"y":0.131875,"color":"red","shape":"network"},{"x":0.104661,"y":0.134062,"color":"red","shape":"network"},{"x":0.421284,"y":0.135625,"color":"green","shape":"network"},{"x":0.788332,"y":0.137188,"color":"amber","shape":"host"},{"x":0.725007,"y":0.144062,"color":"green","shape":"router"},{"x":0.911463,"y":0.154688,"color":"amber","shape":"router"},{"x":0.344181,"y":0.15875,"color":"green","shape":"network"},{"x":0.479332,"y":0.159375,"color":"red","shape":"network"},{"x":0.513926,"y":0.163438,"color":"red","shape":"network"},{"x":0.171211,"y":0.168125,"color":"red","shape":"network"},{"x":0.080035,"y":0.169375,"color":"red","shape":"network"},{"x":0.387863,"y":0.173438,"color":"green","shape":"router"},{"x":0.957197,"y":0.174062,"color":"amber","shape":"network"},{"x":0.127822,"y":0.18125,"color":"red","shape":"router"},{"x":0.752565,"y":0.185312,"color":"green","shape":"host"},{"x":0.850191,"y":0.189688,"color":"amber","shape":"host"},{"x":0.314277,"y":0.189375,"color":"amber","shape":"network"},{"x":0.455585,"y":0.192812,"color":"red","shape":"network"},{"x":0.281149,"y":0.195625,"color":"amber","shape":"network"},{"x":0.655233,"y":0.197188,"color":"purple","shape":"network"},{"x":0.419232,"y":0.198125,"color":"green","shape":"network"},{"x":0.5365,"y":0.201562,"color":"red","shape":"network"},{"x":0.921431,"y":0.201562,"color":"amber","shape":"network"},{"x":0.495456,"y":0.21,"color":"red","shape":"router"},{"x":0.094107,"y":0.213438,"color":"red","shape":"network"},{"x":0.616535,"y":0.215,"color":"purple","shape":"network"},{"x":0.561712,"y":0.218438,"color":"red","shape":"host"},{"x":0.689241,"y":0.221875,"color":"purple","shape":"network"},{"x":0.787746,"y":0.22375,"color":"blue","shape":"ix"},{"x":0.264439,"y":0.229062,"color":"amber","shape":"network"},{"x":0.352682,"y":0.23125,"color":"amber","shape":"network"},{"x":0.312518,"y":0.240625,"color":"amber","shape":"router"},{"x":0.159777,"y":0.248438,"color":"red","shape":"host"},{"x":0.467605,"y":0.247812,"color":"red","shape":"network"},{"x":0.647904,"y":0.247812,"color":"purple","shape":"router"},{"x":0.817942,"y":0.253437,"color":"blue","shape":"network"},{"x":0.692759,"y":0.265,"color":"purple","shape":"network"},{"x":0.281442,"y":0.270312,"color":"amber","shape":"network"},{"x":0.40428,"y":0.27125,"color":"green","shape":"host"},{"x":0.513926,"y":0.271875,"color":"red","shape":"host"},{"x":0.565816,"y":0.28875,"color":"blue","shape":"network"},{"x":0.600117,"y":0.290938,"color":"purple","shape":"host"},{"x":0.654647,"y":0.2925,"color":"purple","shape":"network"},{"x":0.048959,"y":0.296562,"color":"red","shape":"network"},{"x":0.364409,"y":0.303438,"color":"amber","shape":"host"},{"x":0.885371,"y":0.3025,"color":"green","shape":"network"},{"x":0.245676,"y":0.314688,"color":"amber","shape":"host"},{"x":0.008502,"y":0.314375,"color":"red","shape":"network"},{"x":0.191733,"y":0.317188,"color":"blue","shape":"ix"},{"x":0.92231,"y":0.319375,"color":"green","shape":"network"},{"x":0.546174,"y":0.321875,"color":"blue","shape":"ix"},{"x":0.118147,"y":0.328125,"color":"red","shape":"host"},{"x":0.844327,"y":0.329062,"color":"green","shape":"network"},{"x":0.678393,"y":0.33375,"color":"purple","shape":"network"},{"x":0.746409,"y":0.3375,"color":"blue","shape":"host"},{"x":0.299619,"y":0.336875,"color":"amber","shape":"router"},{"x":0.048959,"y":0.344688,"color":"red","shape":"router"},{"x":0.452067,"y":0.348438,"color":"blue","shape":"network"},{"x":0.164175,"y":0.351562,"color":"blue","shape":"network"},{"x":0.881853,"y":0.353125,"color":"green","shape":"router"},{"x":0.712108,"y":0.354062,"color":"purple","shape":"network"},{"x":0.635004,"y":0.355312,"color":"purple","shape":"network"},{"x":0.932864,"y":0.356875,"color":"green","shape":"network"},{"x":0.0,"y":0.3575,"color":"red","shape":"network"},{"x":0.272354,"y":0.372188,"color":"green","shape":"host"},{"x":0.414541,"y":0.370312,"color":"blue","shape":"ix"},{"x":0.349164,"y":0.3775,"color":"amber","shape":"host"},{"x":0.235122,"y":0.37875,"color":"blue","shape":"network"},{"x":0.674875,"y":0.381875,"color":"purple","shape":"router"},{"x":0.330402,"y":0.388438,"color":"blue","shape":"host"},{"x":0.068602,"y":0.388125,"color":"red","shape":"network"},{"x":0.906772,"y":0.390625,"color":"green","shape":"network"},{"x":0.025213,"y":0.39125,"color":"red","shape":"network"},{"x":0.628848,"y":0.395,"color":"purple","shape":"network"},{"x":0.569041,"y":0.396875,"color":"amber","shape":"host"},{"x":0.822046,"y":0.400312,"color":"green","shape":"host"},{"x":0.206098,"y":0.404375,"color":"blue","shape":"network"},{"x":0.388742,"y":0.404688,"color":"green","shape":"network"},{"x":0.498094,"y":0.406875,"color":"green","shape":"host"},{"x":0.721782,"y":0.419062,"color":"purple","shape":"host"},{"x":0.254471,"y":0.419375,"color":"blue","shape":"router"},{"x":0.525359,"y":0.422812,"color":"amber","shape":"router"},{"x":0.656992,"y":0.424062,"color":"purple","shape":"network"},{"x":0.405746,"y":0.4325,"color":"green","shape":"network"},{"x":0.472589,"y":0.434062,"color":"amber","shape":"host"},{"x":0.355614,"y":0.434062,"color":"green","shape":"router"},{"x":0.207857,"y":0.44,"color":"blue","shape":"network"},{"x":0.92788,"y":0.442812,"color":"amber","shape":"network"},{"x":0.806802,"y":0.451562,"color":"blue","shape":"network"},{"x":0.327177,"y":0.45125,"color":"amber","shape":"router"},{"x":0.619466,"y":0.451562,"color":"amber","shape":"router"},{"x":0.881266,"y":0.455625,"color":"amber","shape":"network"},{"x":0.693052,"y":0.456875,"color":"blue","shape":"router"},{"x":0.763706,"y":0.456875,"color":"blue","shape":"ix"},{"x":0.276459,"y":0.45875,"color":"blue","shape":"network"},{"x":0.400469,"y":0.464375,"color":"green","shape":"network"},{"x":0.956611,"y":0.464375,"color":"amber","shape":"network"},{"x":0.505717,"y":0.465625,"color":"amber","shape":"host"},{"x":0.238933,"y":0.466562,"color":"blue","shape":"network"},{"x":0.347992,"y":0.48,"color":"green","shape":"network"},{"x":0.675755,"y":0.481562,"color":"amber","shape":"host"},{"x":0.377895,"y":0.484375,"color":"green","shape":"network"},{"x":0.908824,"y":0.49,"color":"amber","shape":"router"},{"x":0.743184,"y":0.495312,"color":"amber","shape":"host"},{"x":0.158311,"y":0.5,"color":"amber","shape":"network"},{"x":0.959836,"y":0.5,"color":"amber","shape":"network"},{"x":0.453533,"y":0.500313,"color":"green","shape":"router"},{"x":0.581061,"y":0.5,"color":"amber","shape":"router"},{"x":0.681618,"y":0.505938,"color":"amber","shape":"host"},{"x":0.493697,"y":0.505,"color":"amber","shape":"router"},{"x":0.206098,"y":0.508438,"color":"amber","shape":"network"},{"x":0.704779,"y":0.518125,"color":"amber","shape":"router"},{"x":0.335679,"y":0.520625,"color":"amber","shape":"host"},{"x":0.595133,"y":0.520625,"color":"amber","shape":"router"},{"x":0.805336,"y":0.524062,"color":"amber","shape":"host"},{"x":0.827323,"y":0.525938,"color":"amber","shape":"host"},{"x":0.133392,"y":0.527812,"color":"amber","shape":"network"},{"x":0.932571,"y":0.529062,"color":"amber","shape":"network"},{"x":0.663442,"y":0.54125,"color":"amber","shape":"host"},{"x":0.183231,"y":0.544688,"color":"amber","shape":"router"},{"x":0.522721,"y":0.546562,"color":"amber","shape":"router"},{"x":0.317209,"y":0.554688,"color":"blue","shape":"network"},{"x":0.542949,"y":0.561875,"color":"green","shape":"router"},{"x":0.88156,"y":0.563125,"color":"amber","shape":"network"},{"x":0.261507,"y":0.565312,"color":"amber","shape":"host"},{"x":0.13691,"y":0.564688,"color":"amber","shape":"network"},{"x":0.632366,"y":0.569062,"color":"green","shape":"host"},{"x":0.525652,"y":0.571562,"color":"amber","shape":"host"},{"x":0.741132,"y":0.570312,"color":"blue","shape":"ix"},{"x":0.970976,"y":0.571562,"color":"red","shape":"network"},{"x":0.451187,"y":0.57625,"color":"green","shape":"host"},{"x":0.845793,"y":0.580938,"color":"red","shape":"host"},{"x":0.645558,"y":0.588438,"color":"blue","shape":"host"},{"x":0.174142,"y":0.588125,"color":"amber","shape":"network"},{"x":0.343301,"y":0.587812,"color":"blue","shape":"ix"},{"x":0.412196,"y":0.592188,"color":"green","shape":"host"},{"x":0.588977,"y":0.591562,"color":"green","shape":"router"},{"x":0.998534,"y":0.59625,"color":"red","shape":"network"},{"x":0.846673,"y":0.5975,"color":"amber","shape":"router"},{"x":0.503078,"y":0.604375,"color":"green","shape":"router"},{"x":0.728525,"y":0.611562,"color":"blue","shape":"network"},{"x":0.806215,"y":0.61375,"color":"amber","shape":"network"},{"x":0.948695,"y":0.614375,"color":"red","shape":"router"},{"x":0.889475,"y":0.620938,"color":"amber","shape":"network"},{"x":0.283201,"y":0.628125,"color":"red","shape":"host"},{"x":0.592788,"y":0.629375,"color":"green","shape":"router"},{"x":1.0,"y":0.6325,"color":"red","shape":"network"},{"x":0.211082,"y":0.633125,"color":"red","shape":"network"},{"x":0.552038,"y":0.634375,"color":"green","shape":"host"},{"x":0.12489,"y":0.636562,"color":"green","shape":"network"},{"x":0.529757,"y":0.640938,"color":"amber","shape":"host"},{"x":0.468484,"y":0.645,"color":"amber","shape":"router"},{"x":0.8326,"y":0.64625,"color":"amber","shape":"network"},{"x":0.868953,"y":0.64625,"color":"amber","shape":"network"},{"x":0.562592,"y":0.652812,"color":"green","shape":"host"},{"x":0.788625,"y":0.655,"color":"purple","shape":"host"},{"x":0.092348,"y":0.655312,"color":"green","shape":"network"},{"x":0.658165,"y":0.656875,"color":"amber","shape":"network"},{"x":0.330108,"y":0.658438,"color":"blue","shape":"network"},{"x":0.416593,"y":0.66,"color":"amber","shape":"host"},{"x":0.978599,"y":0.660625,"color":"red","shape":"network"},{"x":0.942539,"y":0.663438,"color":"red","shape":"network"},{"x":0.365582,"y":0.666562,"color":"purple","shape":"host"},{"x":0.69569,"y":0.665625,"color":"amber","shape":"network"},{"x":0.248901,"y":0.674062,"color":"green","shape":"host"},{"x":0.226327,"y":0.68,"color":"red","shape":"router"},{"x":0.13779,"y":0.683125,"color":"green","shape":"router"},{"x":0.360891,"y":0.688125,"color":"blue","shape":"ix"},{"x":0.08414,"y":0.690938,"color":"green","shape":"network"},{"x":0.180885,"y":0.691875,"color":"red","shape":"network"},{"x":0.506889,"y":0.692812,"color":"blue","shape":"ix"},{"x":0.713281,"y":0.700625,"color":"amber","shape":"network"},{"x":0.58282,"y":0.703438,"color":"amber","shape":"host"},{"x":0.663149,"y":0.7025,"color":"amber","shape":"router"},{"x":0.258868,"y":0.708125,"color":"red","shape":"network"},{"x":0.884198,"y":0.71125,"color":"purple","shape":"network"},{"x":0.486661,"y":0.717188,"color":"blue","shape":"network"},{"x":0.596892,"y":0.717188,"color":"blue","shape":"ix"},{"x":0.099971,"y":0.723125,"color":"green","shape":"network"},{"x":0.191146,"y":0.723125,"color":"red","shape":"network"},{"x":0.406626,"y":0.728438,"color":"purple","shape":"host"},{"x":0.842861,"y":0.730312,"color":"purple","shape":"router"},{"x":0.296101,"y":0.731875,"color":"purple","shape":"network"},{"x":0.219877,"y":0.732812,"color":"red","shape":"network"},{"x":0.133392,"y":0.735,"color":"green","shape":"network"},{"x":0.70214,"y":0.735625,"color":"amber","shape":"network"},{"x":0.802404,"y":0.74375,"color":"purple","shape":"network"},{"x":0.447962,"y":0.745312,"color":"purple","shape":"host"},{"x":0.424509,"y":0.746875,"color":"purple","shape":"network"},{"x":0.668133,"y":0.748125,"color":"amber","shape":"network"},{"x":0.891821,"y":0.75,"color":"purple","shape":"network"},{"x":0.593081,"y":0.758438,"color":"blue","shape":"network"},{"x":0.385224,"y":0.759375,"color":"purple","shape":"router"},{"x":0.262093,"y":0.761562,"color":"purple","shape":"network"},{"x":0.309587,"y":0.775,"color":"purple","shape":"router"},{"x":0.871006,"y":0.778438,"color":"purple","shape":"network"},{"x":0.669012,"y":0.782188,"color":"green","shape":"host"},{"x":0.835532,"y":0.781562,"color":"purple","shape":"network"},{"x":0.555262,"y":0.783438,"color":"purple","shape":"network"},{"x":0.349458,"y":0.785,"color":"purple","shape":"network"},{"x":0.426268,"y":0.786875,"color":"purple","shape":"network"},{"x":0.515978,"y":0.79,"color":"purple","shape":"host"},{"x":0.313984,"y":0.79125,"color":"red","shape":"host"},{"x":0.256816,"y":0.794062,"color":"purple","shape":"network"},{"x":0.760188,"y":0.798438,"color":"green","shape":"network"},{"x":0.400469,"y":0.810625,"color":"purple","shape":"network"},{"x":0.369393,"y":0.813125,"color":"purple","shape":"network"},{"x":0.504544,"y":0.816562,"color":"blue","shape":"host"},{"x":0.524773,"y":0.815,"color":"purple","shape":"router"},{"x":0.275872,"y":0.8175,"color":"purple","shape":"network"},{"x":0.574612,"y":0.8175,"color":"purple","shape":"network"},{"x":0.632073,"y":0.822812,"color":"green","shape":"host"},{"x":0.320141,"y":0.831875,"color":"purple","shape":"network"},{"x":0.788039,"y":0.8375,"color":"green","shape":"network"},{"x":0.7382,"y":0.8375,"color":"green","shape":"router"},{"x":0.566696,"y":0.85,"color":"purple","shape":"network"},{"x":0.499853,"y":0.855625,"color":"purple","shape":"network"},{"x":0.413075,"y":0.859062,"color":"purple","shape":"network"},{"x":0.218411,"y":0.86625,"color":"red","shape":"network"},{"x":0.540897,"y":0.866875,"color":"purple","shape":"network"},{"x":0.707417,"y":0.866562,"color":"green","shape":"network"},{"x":0.780123,"y":0.87375,"color":"green","shape":"network"},{"x":0.450015,"y":0.878438,"color":"purple","shape":"router"},{"x":0.261507,"y":0.88625,"color":"red","shape":"router"},{"x":0.75022,"y":0.89,"color":"green","shape":"network"},{"x":0.401349,"y":0.897188,"color":"purple","shape":"network"},{"x":0.211961,"y":0.905,"color":"red","shape":"network"},{"x":0.478452,"y":0.9125,"color":"purple","shape":"network"},{"x":0.298153,"y":0.916875,"color":"red","shape":"network"},{"x":0.706245,"y":0.919375,"color":"green","shape":"network"},{"x":0.661683,"y":0.919688,"color":"green","shape":"router"},{"x":0.4163,"y":0.926562,"color":"purple","shape":"network"},{"x":0.620639,"y":0.9275,"color":"green","shape":"network"},{"x":0.445324,"y":0.934375,"color":"purple","shape":"network"},{"x":0.233363,"y":0.935,"color":"red","shape":"network"},{"x":0.562298,"y":0.94,"color":"blue","shape":"network"},{"x":0.26825,"y":0.941562,"color":"red","shape":"network"},{"x":0.518323,"y":0.941875,"color":"blue","shape":"router"},{"x":0.701554,"y":0.956875,"color":"green","shape":"network"},{"x":0.639695,"y":0.968438,"color":"green","shape":"network"},{"x":0.476986,"y":0.970312,"color":"blue","shape":"network"},{"x":0.673116,"y":0.97625,"color":"green","shape":"network"},{"x":0.555556,"y":0.980938,"color":"blue","shape":"network"},{"x":0.497508,"y":0.99625,"color":"blue","shape":"network"},{"x":0.528584,"y":1.0,"color":"blue","shape":"network"}],"edges":[[0,3],[1,3],[2,3],[3,4],[3,5],[3,21],[6,14],[7,14],[8,14],[9,23],[10,14],[11,22],[12,29],[13,23],[14,16],[14,44],[15,29],[17,23],[18,31],[19,31],[20,29],[21,46],[22,32],[23,30],[23,33],[23,40],[24,29],[25,41],[26,41],[27,31],[28,31],[29,38],[29,56],[31,42],[31,50],[32,46],[33,46],[34,49],[35,41],[36,49],[37,52],[39,41],[41,51],[41,57],[43,52],[44,68],[45,52],[46,53],[46,72],[47,49],[48,49],[49,55],[49,62],[50,66],[52,54],[52,59],[52,60],[56,83],[57,68],[58,68],[59,68],[61,74],[62,83],[63,77],[64,66],[64,73],[65,74],[66,69],[66,76],[66,82],[67,77],[68,92],[68,96],[69,74],[70,77],[71,86],[72,110],[73,84],[74,81],[74,88],[74,90],[75,83],[77,80],[77,89],[77,93],[78,86],[79,86],[82,103],[83,84],[83,87],[83,102],[83,115],[84,107],[85,98],[86,91],[86,97],[86,100],[87,98],[92,99],[92,108],[93,111],[94,98],[95,103],[96,124],[97,111],[98,104],[98,112],[98,116],[99,102],[101,103],[102,127],[103,113],[103,117],[103,119],[105,120],[106,111],[107,130],[108,126],[109,120],[110,150],[111,118],[111,121],[111,132],[114,120],[115,125],[115,138],[118,131],[120,123],[120,133],[120,135],[121,129],[122,137],[124,153],[125,136],[126,146],[127,145],[128,137],[129,136],[130,152],[131,145],[132,156],[133,146],[134,137],[136,146],[137,142],[137,143],[137,151],[138,168],[139,152],[140,144],[140,148],[141,156],[142,152],[144,146],[144,154],[145,188],[146,149],[146,158],[146,173],[147,160],[148,152],[148,157],[149,160],[150,195],[152,162],[152,180],[153,185],[154,166],[155,160],[156,159],[156,161],[156,170],[156,171],[157,172],[160,164],[160,178],[160,179],[162,183],[163,166],[163,172],[165,183],[166,188],[167,184],[168,169],[168,195],[169,177],[172,195],[173,199],[174,184],[175,191],[176,185],[177,185],[180,210],[181,191],[182,184],[182,185],[183,187],[183,192],[183,197],[183,201],[184,186],[184,196],[184,202],[185,205],[185,220],[188,190],[188,194],[188,198],[188,225],[189,191],[190,191],[191,203],[191,207],[193,199],[195,209],[195,214],[195,219],[195,229],[198,212],[199,204],[199,208],[199,213],[199,215],[200,212],[205,226],[206,210],[210,217],[210,218],[210,223],[210,224],[211,212],[212,221],[212,227],[212,230],[214,232],[216,226],[219,240],[220,241],[222,232],[225,255],[226,228],[226,233],[226,234],[226,237],[229,248],[231,232],[232,238],[232,239],[232,242],[235,240],[236,241],[240,243],[240,245],[240,249],[240,251],[241,244],[241,246],[241,252],[241,254],[247,248],[248,250],[248,256],[248,257],[248,259],[253,255],[255,258],[255,260],[255,261],[255,262]]}, pos=[[811.92, 5.04], [838.411, 20.676], [787.919, 22.659], [813.618, 46.36], [781.304, 50.096], [846.446, 49.455], [666.709, 54.104], [643.891, 59.672], [687.754, 67.659], [916.432, 77.541], [631.811, 81.894], [754.398, 81.449], [540.071, 90.279], [884.942, 88.243], [661.229, 91.344], [518.541, 96.588], [691.152, 97.696], [940.16, 95.28], [371.284, 100.431], [342.437, 101.849], [560.24, 103.567], [817.484, 101.398], [772.799, 105.512], [906.664, 111.439], [507.295, 117.181], [600.604, 117.075], [623.273, 119.545], [389.195, 124.212], [326.0, 125.123], [537.369, 127.094], [940.918, 124.0], [358.86, 132.15], [792.675, 132.042], [860.699, 134.081], [486.3, 136.445], [584.053, 138.652], [464.208, 140.743], [722.023, 140.404], [559.007, 143.007], [639.677, 145.161], [914.078, 141.983], [611.324, 149.342], [336.065, 153.13], [695.035, 152.238], [656.725, 155.183], [746.298, 156.404], [816.935, 156.763], [452.67, 161.607], [513.439, 164.047], [486.021, 169.531], [380.987, 174.221], [592.008, 174.537], [716.661, 172.815], [838.332, 175.829], [746.927, 184.5], [465.018, 188.456], [548.84, 189.122], [623.257, 189.236], [660.046, 199.589], [684.05, 200.895], [719.995, 202.467], [305.794, 205.215], [521.197, 209.402], [886.271, 207.079], [439.906, 215.553], [278.024, 216.556], [402.709, 218.173], [913.339, 218.714], [646.247, 220.852], [352.737, 224.62], [856.768, 226.085], [736.475, 230.072], [785.526, 229.965], [477.622, 229.73], [306.239, 235.265], [580.827, 237.933], [384.135, 239.836], [884.727, 239.568], [760.603, 242.271], [707.006, 243.289], [921.797, 242.527], [271.292, 242.934], [458.978, 252.543], [554.886, 251.867], [511.746, 257.101], [433.726, 256.783], [733.709, 259.143], [497.884, 263.478], [319.984, 262.952], [902.195, 264.201], [289.114, 265.236], [700.741, 268.663], [662.1, 268.65], [839.378, 270.584], [413.342, 273.517], [537.196, 275.147], [613.093, 275.767], [766.367, 283.13], [445.772, 283.497], [631.231, 285.677], [722.503, 286.225], [550.096, 292.051], [595.917, 293.609], [515.879, 291.818], [413.816, 296.35], [917.31, 297.881], [828.956, 303.714], [496.349, 303.151], [696.431, 303.328], [882.895, 306.15], [747.782, 306.318], [799.314, 307.899], [461.6, 307.887], [546.6, 312.35], [937.108, 313.081], [617.316, 312.574], [435.987, 313.006], [509.811, 322.012], [736.464, 323.053], [531.013, 324.346], [902.153, 328.693], [782.628, 331.385], [379.578, 331.199], [939.665, 335.139], [581.342, 335.12], [670.0, 334.373], [740.48, 338.67], [610.098, 338.131], [413.15, 337.814], [755.906, 346.012], [502.401, 345.895], [680.25, 347.5], [827.092, 350.235], [843.054, 351.786], [362.959, 349.864], [919.472, 354.824], [726.147, 360.724], [397.703, 360.551], [629.673, 363.574], [487.98, 368.342], [643.314, 373.945], [882.165, 375.391], [451.294, 374.067], [365.759, 373.133], [705.033, 378.302], [631.275, 380.027], [781.041, 380.175], [946.707, 381.218], [580.367, 381.389], [856.289, 387.165], [714.54, 390.919], [391.437, 389.148], [505.745, 389.369], [553.324, 391.833], [675.21, 391.984], [966.741, 397.363], [856.807, 397.813], [616.191, 400.582], [773.429, 404.319], [827.413, 407.476], [929.938, 408.696], [886.697, 413.328], [465.415, 413.462], [678.115, 416.434], [967.619, 421.237], [417.008, 415.977], [649.379, 420.048], [358.392, 418.849], [633.897, 424.079], [591.198, 425.277], [846.119, 428.611], [871.89, 429.356], [656.644, 431.814], [814.453, 433.963], [335.59, 429.584], [723.193, 433.9], [495.2, 441.3], [555.636, 434.786], [950.923, 439.708], [923.928, 441.272], [520.847, 439.135], [748.086, 439.331], [442.487, 441.565], [426.504, 445.554], [367.152, 448.442], [517.605, 452.669], [328.513, 452.497], [396.061, 453.176], [617.894, 456.779], [760.605, 462.658], [670.508, 464.075], [725.5, 462.929], [449.959, 463.158], [883.743, 470.446], [603.847, 472.031], [680.243, 472.903], [338.545, 471.557], [402.464, 472.036], [548.799, 478.436], [853.133, 483.547], [474.301, 477.273], [422.233, 479.248], [363.256, 480.174], [753.397, 484.184], [823.503, 490.863], [577.116, 489.441], [561.011, 490.208], [729.181, 491.639], [888.841, 496.177], [677.409, 499.026], [534.229, 497.402], [450.387, 497.662], [482.538, 506.719], [873.581, 513.911], [729.373, 514.183], [848.062, 516.305], [649.852, 514.429], [510.195, 513.421], [562.126, 514.946], [623.833, 518.275], [488.346, 526.077], [445.841, 517.772], [792.702, 524.781], [544.382, 530.053], [523.156, 531.274], [615.841, 534.914], [629.813, 534.142], [459.843, 533.152], [663.587, 537.308], [704.077, 539.03], [490.438, 541.405], [813.875, 551.075], [778.482, 549.965], [658.721, 555.792], [613.44, 558.44], [553.766, 559.751], [419.505, 562.505], [641.116, 566.767], [755.786, 569.229], [807.659, 574.059], [579.135, 571.682], [449.446, 574.978], [787.099, 584.317], [544.21, 583.156], [414.577, 586.703], [598.603, 596.814], [475.642, 594.769], [755.868, 603.349], [724.415, 601.987], [555.117, 602.801], [695.384, 606.267], [575.351, 608.149], [429.5, 605.915], [652.725, 612.745], [454.637, 611.016], [625.714, 612.802], [752.829, 626.901], [709.5, 633.5], [596.206, 631.265], [732.244, 638.756], [650.007, 639.154], [610.572, 649.186], [632.236, 651.855]], colors=[[173, 149, 123], [218, 198, 195], [213, 193, 191], [216, 158, 120], [225, 158, 97], [222, 157, 96], [221, 0, 96], [214, 0, 100], [223, 0, 94], [241, 190, 87], [213, 0, 75], [32, 255, 141], [21, 255, 213], [249, 233, 87], [210, 4, 113], [36, 255, 170], [217, 0, 96], [246, 209, 117], [212, 17, 116], [222, 0, 112], [38, 255, 162], [247, 201, 106], [38, 255, 80], [232, 168, 122], [20, 255, 145], [223, 0, 108], [212, 0, 90], [223, 8, 132], [208, 0, 107], [37, 255, 187], [223, 148, 101], [209, 3, 123], [27, 255, 98], [245, 197, 136], [247, 199, 114], [228, 0, 111], [234, 181, 104], [236, 0, 247], [35, 255, 159], [207, 12, 93], [229, 163, 100], [220, 0, 118], [227, 11, 118], [237, 0, 246], [226, 38, 125], [238, 16, 251], [46, 173, 226], [227, 175, 114], [234, 169, 107], [236, 185, 109], [227, 30, 155], [205, 21, 97], [232, 0, 246], [88, 200, 251], [237, 0, 246], [232, 179, 113], [45, 255, 250], [211, 21, 115], [79, 210, 250], [236, 0, 246], [235, 0, 248], [224, 0, 123], [235, 177, 126], [26, 255, 178], [251, 255, 194], [221, 11, 133], [74, 196, 240], [31, 255, 167], [68, 180, 239], [217, 22, 132], [41, 255, 143], [229, 0, 245], [67, 255, 252], [229, 255, 139], [203, 15, 123], [88, 207, 247], [97, 194, 250], [32, 255, 146], [233, 0, 246], [202, 0, 245], [33, 255, 144], [221, 4, 117], [28, 255, 252], [65, 187, 236], [247, 255, 193], [57, 0, 239], [235, 0, 248], [68, 0, 243], [227, 5, 128], [19, 255, 119], [231, 13, 129], [228, 0, 248], [169, 255, 153], [26, 255, 169], [71, 0, 246], [49, 255, 194], [38, 255, 110], [232, 0, 247], [69, 0, 239], [41, 255, 93], [233, 0, 244], [40, 255, 219], [87, 255, 75], [37, 255, 220], [65, 0, 242], [209, 255, 123], [95, 207, 250], [235, 255, 146], [120, 255, 100], [212, 255, 132], [24, 255, 244], [72, 186, 243], [60, 0, 243], [38, 255, 218], [208, 255, 140], [229, 255, 140], [61, 2, 244], [38, 255, 214], [141, 255, 93], [22, 255, 237], [195, 255, 121], [235, 255, 142], [193, 255, 118], [197, 255, 131], [22, 255, 110], [228, 255, 131], [164, 255, 95], [41, 255, 125], [229, 255, 173], [230, 255, 120], [249, 255, 175], [20, 255, 60], [227, 141, 124], [192, 255, 181], [210, 255, 145], [195, 255, 128], [241, 255, 148], [185, 255, 142], [218, 255, 123], [91, 206, 243], [23, 255, 68], [250, 206, 123], [244, 255, 183], [201, 255, 137], [29, 255, 122], [157, 255, 122], [44, 185, 241], [218, 0, 94], [24, 255, 121], [215, 5, 111], [21, 253, 250], [201, 255, 127], [59, 205, 238], [24, 255, 90], [25, 255, 107], [226, 0, 99], [212, 139, 85], [29, 255, 91], [95, 209, 250], [235, 172, 110], [213, 0, 91], [240, 182, 108], [216, 9, 105], [34, 255, 119], [230, 0, 106], [221, 8, 122], [22, 255, 91], [24, 255, 105], [243, 255, 127], [246, 255, 159], [229, 175, 95], [245, 188, 116], [33, 255, 56], [91, 0, 247], [25, 255, 117], [222, 255, 126], [143, 173, 199], [247, 255, 145], [227, 0, 96], [233, 0, 89], [229, 0, 243], [231, 255, 154], [23, 255, 67], [211, 0, 152], [22, 255, 122], [41, 168, 219], [25, 255, 63], [224, 0, 118], [26, 186, 236], [219, 255, 155], [231, 255, 138], [206, 255, 119], [215, 0, 101], [81, 22, 245], [95, 209, 251], [32, 142, 219], [22, 255, 86], [225, 0, 105], [230, 0, 246], [84, 0, 238], [231, 0, 245], [213, 0, 98], [33, 255, 122], [212, 255, 127], [117, 0, 244], [235, 0, 246], [234, 0, 244], [196, 255, 141], [102, 0, 247], [68, 202, 250], [231, 0, 243], [222, 0, 244], [223, 0, 246], [109, 0, 243], [53, 255, 235], [102, 0, 247], [233, 0, 245], [232, 0, 245], [231, 0, 246], [228, 0, 245], [104, 111, 128], [230, 0, 245], [32, 255, 248], [233, 0, 244], [233, 0, 246], [23, 255, 248], [231, 0, 246], [227, 0, 244], [231, 0, 247], [30, 255, 127], [230, 0, 249], [33, 255, 226], [24, 255, 225], [232, 0, 244], [227, 0, 245], [233, 0, 245], [211, 0, 82], [235, 0, 244], [19, 255, 225], [42, 255, 236], [228, 0, 247], [211, 0, 97], [30, 255, 247], [236, 0, 244], [217, 0, 113], [220, 0, 244], [224, 0, 105], [25, 255, 31], [34, 255, 41], [231, 0, 248], [21, 255, 62], [228, 0, 244], [210, 0, 116], [64, 255, 249], [234, 0, 118], [46, 255, 250], [66, 255, 50], [31, 255, 30], [38, 255, 249], [57, 255, 55], [58, 255, 250], [58, 255, 252], [44, 255, 248]];
    const limit=(v,low=0,high=1)=>Math.min(high,Math.max(low,v));
    const ease=v=>{v=limit(v);return v*v*(3-2*v)};
    const mix=(a,b,k)=>a+(b-a)*k;
    const times=(t,a,b)=>ease((t-a)/(b-a));
    function withAlpha(op,fn){ctx.save();ctx.globalAlpha*=op;fn();ctx.restore()}
    function stroke(points,ink,width=1,dash=[]){
     ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
    }
    function poly(points,fill,border,width=1){
     ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(border){ctx.strokeStyle=border;ctx.lineWidth=width;ctx.stroke()}
    }
    function ellipse(x,y,rx,ry,fill,border,w=1){
     ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(border){ctx.strokeStyle=border;ctx.lineWidth=w;ctx.stroke()}
    }
    function geom(shape,x,y,r,sy,fill,edge,w){
     if(shape==='host'){ellipse(x,y,r,r*sy,fill,edge,w);return}
     const count=shape==='ix'?10:shape==='router'?4:6;
     const points=Array.from({length:count},(_,i)=>{const a=(shape==='network'?0:-Math.PI/2)+i*2*Math.PI/count,d=shape==='ix'&&i%2?r*.45:r;return[x+d*Math.cos(a),y+d*Math.sin(a)*sy]});poly(points,fill,edge,w);
    }
    const mounts=[
     {name:'Blockchain',ids:[182,186,184,95],height:331},
     {name:'DNS',ids:[219,180,198,228],height:361},
     {name:'CDN',ids:[149,160,155,179],height:328},
    ];
    const serviceNodes=new Set(mounts.flatMap(s=>s.ids));
    const shades=colors.map(([r,g,b],i)=>{
     const max=Math.max(r,g,b),min=Math.min(r,g,b);
     if(max-min<38){[r,g,b]={green:[42,207,107],purple:[176,57,228],red:[223,41,99],blue:[63,157,222],amber:[227,169,87]}[nodes[i].color]}
     const lum=.22*r+.66*g+.12*b;
     return [r,g,b].map(v=>Math.round(.78*v+.22*lum));
    });
    const rgb=(c,f=1,a=0)=>'rgb('+c.map(v=>Math.round(limit(v*f+a,0,255))).join(',')+')';
    function project([x,y],k){
     return [mix(x,640+(x-622)*1.38+(y-328)*.15,k),mix(y,510+(y-328)*.47,k)];
    }
    const radius={host:5.8,router:6.0,ix:9.4,network:5.6};
    const height=nodes.map((n,i)=>({host:8,router:11,ix:16,network:6}[n.shape]+2.2*Math.cos(i*1.7)));
    const sortY=pos.map((_,i)=>i).sort((a,b)=>pos[a][1]-pos[b][1]);
    function gradient(x,y,X,Y,stops){const g=ctx.createLinearGradient(x,y,X,Y);stops.forEach(([n,c])=>g.addColorStop(n,c));return g}
    function sky(){
     let g=ctx.createRadialGradient(638,310,55,638,368,850);g.addColorStop(0,'#f6faff');g.addColorStop(.59,'#e7eef7');g.addColorStop(1,'#becee2');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
    }
    function sceneGround(k){
     // A softly bounded grid reinforces the presentation plane without covering the topology.
     ctx.save();
     const mk=(x,y)=>project([x,y],k);
     for(let y=-65;y<770;y+=43){
     const [a,b]=[mk(165,y),mk(1075,y)];
     const fade=gradient(...a,...b,[[0,'rgba(129,154,177,0)'],[.22,'rgba(129,154,177,.15)'],[.78,'rgba(129,154,177,.15)'],[1,'rgba(129,154,177,0)']]);
     stroke([a,b],fade,.8);
     }
     for(let x=162;x<1080;x+=39){
     const [a,b]=[mk(x,-75),mk(x,755)];
     const fade=gradient(...a,...b,[[0,'rgba(129,154,177,0)'],[.23,'rgba(129,154,177,.15)'],[.80,'rgba(129,154,177,.15)'],[1,'rgba(129,154,177,0)']]);
     stroke([a,b],fade,.8);
     }ctx.restore();
    }
    function network(k,rise,linkOpacity=1){
     const ground=pos.map(p=>project(p,k)),p=ground.map(([x,y],i)=>[x,y-height[i]*rise]);
     for(let i=0;i<nodes.length;i++){
     const [x,y]=ground[i],r=radius[nodes[i].shape];
     ellipse(x+2*k,y+1.5*k,r*1.14,r*.44,'rgba(57,79,100,'+(.13*k)+')');
     }
     if(linkOpacity>0) withAlpha(linkOpacity,()=>{
      for(const [a,b] of edges){stroke([p[a],p[b]],'#343e4b',nodes[a].shape==='network'||nodes[b].shape==='network'?1.1:1.46)}
     });
     for(const i of sortY){
     const [x,y]=p[i],n=nodes[i],c=shades[i],r=radius[n.shape]*(serviceNodes.has(i)?1.14:1);
     const f=ctx.createRadialGradient(x-.33*r,y-.44*r,0,x,y,1.16*r);
     f.addColorStop(0,rgb(c,.55,112));f.addColorStop(.4,rgb(c,.9,15));f.addColorStop(.79,rgb(c,.86));f.addColorStop(1,rgb(c,.55));
     const sy=n.shape==='host'?.99:mix(1,.72,k);
     if(n.shape!=='host')geom(n.shape,x,y+k*2.5,r,sy,rgb(c,.64),rgb(c,.53),.7);
     geom(n.shape,x,y,r,sy,f,rgb(c,.6),.95);
     }return p;
    }
    function icon(name,x,y){
     ctx.save();ctx.translate(x,y);ctx.strokeStyle='#18597d';ctx.fillStyle='#18597d';ctx.lineWidth=2.6;ctx.lineCap='round';ctx.lineJoin='round';
     if(name==='Blockchain'){
      for(const [a,b] of [[-6,4],[6,-4]]){ctx.save();ctx.translate(a,b);ctx.rotate(-.53);ctx.beginPath();ctx.roundRect(-10,-6,20,12,4);ctx.stroke();ctx.restore()}
     }else if(name==='DNS'){
      ellipse(0,0,13,13,null,'#18597d',2);ellipse(0,0,5.8,13,null,'#18597d',2);stroke([[-13,0],[13,0]],'#18597d',2);
     }else if(name==='CDN'){
      stroke([[-15,7],[-15,-1],[15,-1],[15,7]],'#18597d',2.3);stroke([[0,-10],[0,-1]],'#18597d',2.3);
      for(const p of [[0,-11],[-15,9],[15,9]])ellipse(...p,3,3,'#e7fcff','#18597d',2.3);
     }else{poly([[0,-15],[12,-10],[11,2],[8,9],[0,14],[-8,9],[-11,2],[-12,-10]],null,'#18597d',2.4);stroke([[-6,-1],[-1,4],[6,-5]],'#18597d',2.6)}
     ctx.restore();
    }
    function glass(cx,cy,name,angle,replacing,scale){
     ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);
     const half=62,c=Math.cos(angle),s=Math.sin(angle),tilt=.31,up=Math.sqrt(1-tilt**2);
     const pt=(x,y,z)=>[c*x+s*z,tilt*(-s*x+c*z)-up*y];
     const corners=[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]].map(v=>pt(...v.map(a=>a*half)));
     const face=(a,fill,edge,w=1)=>poly(a.map(i=>corners[i]),fill,edge,w);
     // Visible back edges and the tinted side walls suggest solid glass at the wide shot scale.
     [[0,1],[1,2],[2,3],[3,0],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>stroke([corners[a],corners[b]],'rgba(68,139,174,.39)',1.3,[3,4]));
     const faces=[
     {q:[7,6,2,3],normal:c,label:name},
     {q:[6,5,1,2],normal:-s,label:replacing?'PKI':''},
     {q:[5,4,0,1],normal:-c,label:''},
     {q:[4,7,3,0],normal:s,label:''}
     ].filter(f=>f.normal>.0001).sort((a,b)=>a.normal-b.normal);
     for(const {q,normal,label} of faces){
     const front=normal>.64;
     const tint=gradient(-65,-65,67,68,front?[[0,'rgba(232,253,255,.93)'],[.53,'rgba(170,220,243,.86)'],[1,'rgba(123,195,232,.79)']]:[[0,'rgba(158,213,241,.87)'],[1,'rgba(80,158,204,.76)']]);
     face(q,tint,'#4f97b6',1.7);
     const l=corners[q[0]],r=corners[q[1]],b=corners[q[3]];
     const u=[(r[0]-l[0])/124,(r[1]-l[1])/124],v=[(b[0]-l[0])/124,(b[1]-l[1])/124];
     ctx.save();ctx.transform(...u,...v,...l);
     stroke([[4,26],[4,4],[28,4]],'rgba(255,255,255,.88)',2.3);stroke([[97,120],[120,120],[120,99]],'rgba(247,255,255,.66)',1.8);
     if(label&&normal>.37){withAlpha(limit((normal-.37)/.30),()=>{
     icon(label,62,47);captionOnFace(label);
     })}
     ctx.restore();
     }
     face([4,5,6,7],gradient(-80,-92,60,-30,[[0,'rgba(241,253,255,.95)'],[1,'rgba(168,221,243,.86)']]),'#599cb9',1.7);
     stroke([corners[7],corners[6],corners[5]],'rgba(251,255,255,.94)',2);
     ctx.restore();
    }
    function service(t,i,p){
     const start=5+i,show=times(t,start,start+.68);if(!show)return;
     const m=mounts[i],primary=p[m.ids[0]],cx=primary[0],cy=primary[1]-m.height;
     const build=times(t,start+.08,start+.69),currentY=cy+(1-build)*17;
     const sockets=m.ids.map((id,j)=>({id,j,x:p[id][0]})).sort((a,b)=>a.x-b.x);
     sockets.forEach(({id,j},slot)=>{
      const a=p[id],from=[a[0],a[1]-2];
      const port=[cx+(slot-1.5)*15,currentY+60+slot*1.1];
      const handoff=i===0 && j===0 && t>8;
      let progress=times(t,start+.05*j,start+.48+.05*j);
      let target=port,newLink=false;
      const accent=handoff?times(t,8,8.13):0;
      if(handoff && t<8.42){
       progress=1-times(t,8.10,8.42);
      }else if(handoff){
       // Route the same host to an unused socket on the existing DNS service.
       const dns=mounts[1],host=p[dns.ids[0]];
       target=[host[0]-51,host[1]-dns.height+62];
       progress=times(t,8.46,8.93);
       newLink=true;
      }
      const endpoint=[mix(from[0],target[0],progress),mix(from[1],target[1],progress)];
      withAlpha(show,()=>{
       if(progress>0){
        stroke([from,endpoint],'rgba(246,254,255,.88)',j===0?4.4:3.6);
        stroke([from,endpoint],newLink?'#087e78':j===0?'#21658b':'#447c9e',j===0?2.55:1.8,[6,5]);
       }
       ellipse(a[0],a[1]+.5,j===0?10.1:8.1,j===0?7.2:5.8,null,'#effdff',3);
       ellipse(a[0],a[1]+.5,j===0?10.1:8.1,j===0?7.2:5.8,null,newLink?'#087e78':j===0?'#255778':'#527894',1.3);
       if(handoff && t<9){
        const pulse=accent*(1-times(t,8.91,9));
        withAlpha(pulse,()=>{
         ellipse(a[0],a[1]+.5,15.6,10.7,null,'#008d82',2.1);
         if(progress>0 && progress<1){
          ctx.save();ctx.shadowColor='#00bda8';ctx.shadowBlur=9;
          ellipse(...endpoint,3.7,3.7,'#ebfffa','#008a80',1.5);ctx.restore();
         }
        });
       }
      });
     });
     withAlpha(build,()=>glass(cx,currentY,m.name,-.33,false,mix(.81,1,build)));
    }
    function refreshBackground(){
     const physicalWidth=Math.max(320,Math.min(1600,Math.ceil(layer.clientWidth*Math.min(2,window.devicePixelRatio||1)/16)*16));
     if(canvas.width===physicalWidth && points.length)return;
     canvas.width=background.width=physicalWidth;
     canvas.height=background.height=physicalWidth*9/16;
     pixelScale=physicalWidth/1280;
     ctx=background.getContext('2d',{alpha:false});
     ctx.setTransform(pixelScale,0,0,pixelScale,0,0);
     ctx.lineCap='round';ctx.lineJoin='round';
     sky();sceneGround(1);points=network(1,1);
     ctx=canvas.getContext('2d',{alpha:false});
     ctx.lineCap='round';ctx.lineJoin='round';
     lastFrame=-1;
    }
    function show(t){
     lastTime=t;
     if(!Number.isFinite(t))return;
     if(scaleDirty){refreshBackground();scaleDirty=false;}
     const frame=Math.min(270,Math.floor(t*30+1e-6));
     if(frame===lastFrame)return;
     lastFrame=frame;
     ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
     for(const text of texts.values())text.style.visibility='hidden';
     if(frame<150){
      const time=frame/30,tilt=times(time,2.15,4.65);
      ctx.setTransform(pixelScale,0,0,pixelScale,0,0);
      sky();
      sceneGround(tilt);
      withAlpha(times(time,.04,1.1),()=>network(tilt,times(time,2.9,4.65),times(time,1.4,2.75)));
      return;
     }
     ctx.drawImage(background,0,0);
     ctx.setTransform(pixelScale,0,0,pixelScale,0,0);
     mounts.forEach((_,i)=>service(frame/30,i,points));
    }
    new ResizeObserver(() => {
      scaleDirty = true;
      show(lastTime);
    }).observe(layer);
    return show;
  }

  window.seedArchitectureScenes = { createRack, createTopology };
})();
