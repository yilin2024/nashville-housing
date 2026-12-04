/* Interactive Nashville rental prices on locally bundled U.S. Census cartography. */
(() => {
  'use strict';

  const WORLD = 2 ** 26;
  const CELL = WORLD / 2048;
  const MIN_ZOOM = 8;
  const MAX_ZOOM = 18;
  const DOWNTOWN = { lat: 36.1590331, lon: -86.7786815 };
  const directory = new URL('./map-tiles/', document.currentScript.src);
  const decoded = new Map();
  const loading = new Map();
  const failed = new Set();
  const listeners = new Set();
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 0 });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function button(className, label, title) {
    const node = element('button', className, label);
    node.type = 'button';
    if (title) { node.title = title; node.setAttribute('aria-label', title); }
    return node;
  }
  function vectorIcon(name) {
    const paths = {
      plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
      fit: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
      home: 'M12 2v3m0 14v3M2 12h3m14 0h3M18 12a6 6 0 1 1-12 0a6 6 0 0 1 12 0Zm-4 0a2 2 0 1 0-4 0a2 2 0 0 0 4 0Z',
      close: 'm6 6 12 12M18 6 6 18',
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', paths[name]); svg.append(path); return svg;
  }
  function project(lon, lat) {
    return {
      x: (lon + 180) * WORLD / 360,
      y: (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) * WORLD / 2,
    };
  }
  function geographic(x, y) {
    return {
      lon: x / WORLD * 360 - 180,
      lat: Math.atan(Math.sinh(Math.PI * (1 - y * 2 / WORLD))) * 180 / Math.PI,
    };
  }
  function decodePart(part) {
    const coords = [];
    let value = 0, bits = 0, x = 0, y = 0, isX = true;
    for (let i = 0; i < part.length; i++) {
      const c = part.charCodeAt(i) - 63;
      value += (c & 31) * 2 ** bits;
      if (c & 32) { bits += 5; continue; }
      const delta = value & 1 ? -(value + 1) / 2 : value / 2;
      if (isX) { x += delta; coords.push(x); } else { y += delta; coords.push(y); }
      isX = !isX; value = 0; bits = 0;
    }
    return coords;
  }
  function streetText(name) {
    return name.replace(/^Interstate\s*(\d+)/i, 'I-$1').replace(/^I[- ]?\s*(\d+)/, 'I-$1')
      .replace(/^US Hwy\s+/, 'US-').replace(/^State (?:Hwy|Route)\s+/, 'TN-');
  }
  function labelSamples(coords, ox, oy, div, kind, name, output) {
    if (!name || !['h','a','l'].includes(kind) || coords.length < 4) return;
    const leng = [0];
    for (let i = 2; i < coords.length; i += 2) leng.push(leng.at(-1) + Math.hypot(coords[i] - coords[i-2],coords[i+1] - coords[i-1]));
    const total = leng.at(-1), span = total * div;
    if (span < 28) return;
    const count = Math.min(45, Math.max(1, Math.ceil(span / (kind === 'l' ? 1700 : 3200))));
    const display = streetText(name);
    let j = 1;
    for (let n = 0; n < count; n++) {
      const target = total * (n + .5) / count;
      while (j < leng.length - 1 && leng[j] < target) j++;
      const dx = coords[j*2] - coords[j*2-2], dy = coords[j*2+1] - coords[j*2-1];
      const ratio = (target - leng[j-1]) / (leng[j] - leng[j-1] || 1);
      let angle = Math.atan2(dy, dx);
      if (angle > Math.PI / 2) angle -= Math.PI;
      if (angle < -Math.PI / 2) angle += Math.PI;
      output.push({x:ox+(coords[j*2-2]+dx*ratio)*div, y:oy+(coords[j*2-1]+dy*ratio)*div, angle, span, kind, name:display});
    }
  }
  function registerTile(key, raw) {
    const [ox,oy,div,names,features,labels,keys] = raw;
    const paths = {};
    const streets = [];
    for (const [kind,index,encoded] of features) {
      const path = paths[kind] || (paths[kind] = new Path2D());
      for (const part of encoded.split('!')) {
        const pts = decodePart(part);
        if (pts.length < 4) continue;
        path.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i+=2) path.lineTo(pts[i],pts[i+1]);
        if (['p','g','w','c','s'].includes(kind)) path.closePath();
        labelSamples(pts,ox,oy,div,kind,names[index],streets);
      }
    }
    const text = (labels || []).map(([name,lon,lat,rank]) => ({name,rank,...project(lon,lat)}));
    decoded.set(key,{ox,oy,div,paths,streets,text,keys:keys ? new Set(keys) : null});
    failed.delete(key);
    listeners.forEach(fn => fn());
  }
  function loadTile(key) {
    if (decoded.has(key) || loading.has(key) || failed.has(key)) return;
    const script = document.createElement('script');
    script.src = new URL(key+'.js',directory).href;
    script.async = true;
    loading.set(key,script);
    const end = () => {
      loading.delete(key);
      if (!decoded.has(key)) failed.add(key);
      script.remove();
      listeners.forEach(fn=>fn());
    };
    script.onload = end; script.onerror = end;
    document.head.append(script);
  }

  const neighborhoodLabels = [
    ['Germantown',-86.787,36.180],['East Nashville',-86.744,36.177],['The Gulch',-86.782,36.153],
    ['West End',-86.827,36.140],['Sylvan Park',-86.854,36.141],['The Nations',-86.859,36.164],
    ['Green Hills',-86.819,36.104],['Donelson',-86.662,36.168],['Joelton',-86.865,36.311],
    ['Madison',-86.714,36.263],['Bellevue',-86.936,36.073],['Berry Hill',-86.766,36.118],
    ['12 South',-86.790,36.123],['Edgehill',-86.780,36.145],['Melrose',-86.773,36.110],
    ['Wedgewood-Houston',-86.765,36.135],['Midtown',-86.799,36.151],
  ].map(([name,lon,lat])=>({name,rank:'district',...project(lon,lat)}));
  const paper='#edf0e7';
  function drawVector(ctx, tile, camera, ratio, overview) {
    const {factor,width,height,center,zoom} = camera;
    const tx=(tile.ox-center.x)*factor+width/2, ty=(tile.oy-center.y)*factor+height/2;
    const unit=tile.div*factor;
    ctx.setTransform(ratio*unit,0,0,ratio*unit,ratio*tx,ratio*ty);
    ctx.lineJoin='round';ctx.lineCap='round';
    const fill=(kind,color)=>{if(!tile.paths[kind])return;ctx.fillStyle=color;ctx.fill(tile.paths[kind]);};
    const line=(kind,color,pixels)=>{if(!tile.paths[kind])return;ctx.lineWidth=pixels/unit;ctx.strokeStyle=color;ctx.stroke(tile.paths[kind]);};
    fill('p','#c7ddbf');fill('g','#cde0c6');fill('c','#dbe3d1');fill('s','#d3ddcd');fill('w','#a2cbd1');
    if (overview) line('b','#bbc9b7',.9);
    const detail=Math.max(0, Math.min(5,zoom-12));
    if (zoom>=13.5) { ctx.setLineDash([3/unit,2/unit]);line('f','#bccab0',1.2);ctx.setLineDash([]); }
    if (zoom>=11.35) {
      if (zoom>=13.4) line('l','#d0d5ca',1.25+detail*.82);
      line('l','#fffffa',.65+detail*.69);
      line('r','#f8f2dc',1.1+detail*.60);
    }
    const arterial=zoom<10?1.1:zoom<12?1.7:2.25+detail*.85;
    const motorway=zoom<10?1.95:zoom<12?2.85:3.1+detail*1.08;
    line('a','#c6b889',arterial+1.2);line('a','#fff9df',arterial);
    line('h','#b59863',motorway+1.6);line('h','#f6daa0',motorway);
  }
  function overlaps(a,b,gap=0) {
    return a.x < b.x+b.w+gap && a.x+a.w+gap>b.x && a.y<b.y+b.h+gap && a.y+a.h+gap>b.y;
  }
  function groupTag(group) {
    const known=group.members.filter(p=>p.price!=null);
    if (!known.length) return {text:'待询',from:false};
    const minimum=Math.min(...known.map(p=>p.price));
    const from=known.some(p=>p.price>minimum || p.from || p.maximum>minimum);
    return {text:money.format(minimum),from};
  }
  function containsBounds(arr) {
    if (!arr.length) return null;
    const box={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity};
    for (const row of arr) {
      box.left=Math.min(box.left,row.x);box.right=Math.max(box.right,row.x);
      box.top=Math.min(box.top,row.y);box.bottom=Math.max(box.bottom,row.y);
    }
    return box;
  }
  function normalizePlaces(rows) {
    const result=[], ids=new Set();
    for (const raw of rows || []) {
      if (raw.id==null || raw.lat==null || raw.lon==null || ids.has(String(raw.id))) continue;
      const lat=Number(raw.lat),lon=Number(raw.lon);
      if (!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85 || Math.abs(lon)>180) continue;
      const p=Number(raw.price),id=String(raw.id);
      ids.add(id);
      result.push({id,name:String(raw.name||'房源'),subtitle:raw.subtitle||'',lat,lon,...project(lon,lat),
        price:raw.price!=null&&Number.isFinite(p)&&p>0?p:null,maximum:Number(raw.priceMax)||0,from:Boolean(raw.priceFrom)});
    }
    return result;
  }
  function mount(container, options={}) {
    if (!(container instanceof Element)) throw new TypeError('A map container is required.');
    let places=normalizePlaces(options.places), index=new Map(places.map(p=>[p.id,p]));
    let selected=options.selectedId!=null?String(options.selectedId):null;
    let focusId=options.focusId!=null?String(options.focusId):null;
    let fitOnResize=options.initialView==='fit';
    let destroyed=false, frame=0, viewTimer=0, gesture=null, ignoredClick=false;
    let groups=[], openGroup=null, opener=null, lastView=null, lastPins='', hasSized=false;
    const pointers=new Map();
    const downtown=project(DOWNTOWN.lon,DOWNTOWN.lat);
    // The region extents bound unconstrained panning outside the mapped counties.
    const nw=project(-88.25,37.03),se=project(-85.4,35.12);
    const c={center:{...downtown},zoom:12.5,width:0,height:0,factor:0};
    const root=element('div','nrm');
    const surface=element('div','nrm-surface');
    surface.tabIndex=0;surface.setAttribute('role','region');
    surface.setAttribute('aria-label','房源价格地图，方向键平移，加减键缩放，Home 键返回 Downtown');
    const canvas=element('canvas','nrm-canvas');canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    const pins=element('div','nrm-pins');
    const destination=element('div','nrm-destination');
    const dstMark=element('span','nrm-dst-mark');
    const dstLabel=element('span','nrm-dst-text','501 Broadway');
    destination.append(dstMark,dstLabel);destination.setAttribute('aria-label','通勤终点，501 Broadway');
    const controls=element('div','nrm-controls');
    const zoomBlock=element('div','nrm-block'),viewBlock=element('div','nrm-block');
    const controlsConfig=[['plus','放大地图',zoomBlock],['minus','缩小地图',zoomBlock],['fit','显示全部筛选房源',viewBlock],['home','回到 Downtown 终点',viewBlock]];
    const controlNodes={};
    for (const [key,label,group] of controlsConfig) {
      const b=button('nrm-control','',label);b.dataset.action=key;b.append(vectorIcon(key));group.append(b);controlNodes[key]=b;
    }
    controls.append(zoomBlock,viewBlock);
    const credits=element('div','nrm-credit');
    const creditLink=element('a','', 'U.S. Census Bureau · TIGER/Line 2025');
    creditLink.href='https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2025.html';
    creditLink.target='_blank';creditLink.rel='noopener noreferrer';credits.append(creditLink);
    const scale=element('div','nrm-scale'),scaleText=element('span','');
    scale.append(scaleText);scale.setAttribute('aria-hidden','true');
    const empty=element('div','nrm-empty');empty.hidden=true;
    const picker=element('section','nrm-picker');picker.hidden=true;picker.setAttribute('role','dialog');picker.setAttribute('aria-label','重叠位置的房源');
    const status=element('div','nrm-sr');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const fallback=new Image();
    fallback.onload=()=>schedule();fallback.src=new URL('../metro-map.webp',directory).href;
    surface.append(canvas,pins,destination);root.append(surface,controls,scale,credits,empty,picker,status);
    container.replaceChildren(root);
    const cleanups=[];
    function on(node,event,handle,opts) {node.addEventListener(event,handle,opts);cleanups.push(()=>node.removeEventListener(event,handle,opts));}
    function schedule() {if (!destroyed && !frame)frame=requestAnimationFrame(render);}
    function screen(x,y) {return {x:(x-c.center.x)*c.factor+c.width/2,y:(y-c.center.y)*c.factor+c.height/2};}
    function toWorld(x,y) {return {x:c.center.x+(x-c.width/2)/c.factor,y:c.center.y+(y-c.height/2)/c.factor};}
    function clampView() {
      c.zoom=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,c.zoom));c.factor=256*2**c.zoom/WORLD;
      c.center.x=Math.max(nw.x,Math.min(se.x,c.center.x));c.center.y=Math.max(nw.y,Math.min(se.y,c.center.y));
    }
    function viewBounds() {
      const a=toWorld(0,0),b=toWorld(c.width,c.height),left=geographic(a.x,a.y),right=geographic(b.x,b.y);
      return {west:left.lon,north:left.lat,east:right.lon,south:right.lat};
    }
    function setZoom(value,x=c.width/2,y=c.height/2) {
      const anchor=toWorld(x,y);c.zoom=value;clampView();
      c.center={x:anchor.x-(x-c.width/2)/c.factor,y:anchor.y-(y-c.height/2)/c.factor};
      closePicker(false);clampView();schedule();
    }
    function fitRows(rows, maxZoom=15.1) {
      const bounds=containsBounds(rows);
      if (!bounds){home();return;}
      if (!c.width||!c.height){fitOnResize=true;return;}
      const usableW=Math.max(40,c.width-126),usableH=Math.max(45,c.height-116);
      const f=Math.min(usableW/Math.max(1,bounds.right-bounds.left),usableH/Math.max(1,bounds.bottom-bounds.top));
      c.zoom=Math.max(MIN_ZOOM,Math.min(maxZoom,Math.log2(f*WORLD/256)));
      c.center={x:(bounds.left+bounds.right)/2,y:(bounds.top+bounds.bottom)/2};
      clampView();closePicker(false);schedule();
    }
    function fit() {fitRows(places);}
    function home() {
      c.center={...downtown};c.zoom=c.width&&c.width<470?12.05:12.55;
      clampView();closePicker(false);schedule();
    }
    function closePicker(restore) {
      if (picker.hidden) return;
      picker.hidden=true;picker.replaceChildren();openGroup=null;
      if (restore) {
        if (opener?.isConnected)opener.focus({preventScroll:true});else surface.focus({preventScroll:true});
      }
      opener=null;
    }
    function select(id,{focus=false}={}) {
      selected=id!=null?String(id):null;
      const p=index.get(selected);
      if (p&&focus) {
        if (!c.width)focusId=p.id;
        c.center={x:p.x,y:p.y};c.zoom=Math.max(c.zoom,15.25);clampView();
      }
      closePicker(false);lastPins='';schedule();
    }
    function selectUser(p) {
      select(p.id);
      status.textContent=p.name+'，'+(p.price==null?'价格待询':money.format(p.price));
      if (typeof options.onSelect==='function') options.onSelect(p.id);
    }
    function tagBox(g) {
      const price=groupTag(g);g.tag=price;
      const num=g.members.length;
      const textWidth=ctx?ctx.measureText(price.text).width:price.text.length*8;
      const w=Math.max(47,Math.ceil(18+textWidth+(price.from?13:0)+(num>1?24+String(num).length*7:0)));
      const h=29;
      const pos=screen(g.sumX/num,g.sumY/num);
      // At the edge retain the true anchor and move only its label.
      const x=Math.max(3,Math.min(c.width-w-3,pos.x-w/2));
      const y=Math.max(3,Math.min(c.height-h-5,pos.y-h-5));
      g.sx=pos.x;g.sy=pos.y;g.box={x,y,w,h};
      return g;
    }
    function merge(a,b) {
      a.members.push(...b.members);
      a.sumX+=b.sumX;a.sumY+=b.sumY;
      return tagBox(a);
    }
    function visibleGroups() {
      if (ctx)ctx.font='700 13px "DM Sans", Arial, sans-serif';
      const grid=new Map();let active=null;let count=0;
      const tileW=c.width<440?98:127,tileH=c.width<440?58:65;
      for (const p of places) {
        const s=screen(p.x,p.y);
        if (s.x<0||s.y<0||s.x>c.width||s.y>c.height)continue;
        count++;
        if (p.id===selected) {active=tagBox({members:[p],sumX:p.x,sumY:p.y,active:true});continue;}
        const gkey=Math.floor(p.x*c.factor/tileW)+':'+Math.floor(p.y*c.factor/tileH);
        let g=grid.get(gkey);
        if (!g){g={members:[],sumX:0,sumY:0};grid.set(gkey,g);}
        g.members.push(p);g.sumX+=p.x;g.sumY+=p.y;
      }
      let result=Array.from(grid.values(),tagBox).sort((a,b)=>b.members.length-a.members.length||a.sx-b.sx);
      // Neighboring cells can still yield coincident labels. Merge such groups while
      // retaining every member for the cluster chooser, including undisclosed prices.
      for(let i=0;i<result.length;i++) {
        let joined=false;
        for(let j=i+1;j<result.length;j++) {
          if(overlaps(result[i].box,result[j].box,6)){
            merge(result[i],result[j]);result.splice(j,1);joined=true;break;
          }
        }
        if(joined)i=-1;
      }
      const noGo=[
        {x:controls.offsetLeft-4,y:controls.offsetTop-4,w:controls.offsetWidth+8,h:controls.offsetHeight+8},
        {x:0,y:c.height-22,w:85,h:22},
        {x:credits.offsetLeft-3,y:credits.offsetTop-3,w:credits.offsetWidth+6,h:credits.offsetHeight+6},
      ];
      const dest=screen(downtown.x,downtown.y);
      if(dest.x>=0&&dest.y>=0&&dest.x<=c.width&&dest.y<=c.height){
        const labelLeft=dest.x>c.width-115;
        noGo.push({x:labelLeft?dest.x-99:dest.x-10,y:dest.y-12,w:108,h:25});
        destination.style.transform='translate('+dest.x+'px,'+dest.y+'px)';
        destination.classList.toggle('nrm-dst-left',labelLeft);destination.hidden=false;
      }else destination.hidden=true;
      const lockedLabels=[];
      if (ctx) {
        const low = decoded.get('overview')?.text || [];
        const candidates = c.zoom>=11.35 ? neighborhoodLabels.concat(low.filter(v=>v.rank===1||v.rank===2)) : low.filter(v=>v.rank===1||v.rank===2);
        const eligible=candidates.map(v=>({v,s:screen(v.x,v.y),style:labelStyle(v.rank)}))
          .filter(({v,s,style})=>style&&v.name!=='Nashville'&&s.x>50&&s.x<c.width-50&&s.y>19&&s.y<c.height-23)
          .sort((a,b)=>a.style[2]-b.style[2]||Math.abs(a.s.x-c.width/2)+Math.abs(a.s.y-c.height/2)-Math.abs(b.s.x-c.width/2)-Math.abs(b.s.y-c.height/2));
        for(const {v,s,style} of eligible) {
          if(lockedLabels.length>=Math.max(2,Math.floor(c.width/210)))break;
          ctx.font=style[0];
          const w=ctx.measureText(v.name).width+9,box={x:s.x-w/2,y:s.y-9,w,h:18};
          if(noGo.some(o=>overlaps(o,box,6))||lockedLabels.some(l=>Math.hypot(l.x-s.x,l.y-s.y)<95))continue;
          lockedLabels.push({name:v.name,x:s.x,y:s.y,style});noGo.push(box);
        }
      }
      // Reserve the destination/control positions and offer a displaced label with a real
      // anchor and leader when a tag could otherwise obscure one of them.
      if(active)result.unshift(active);
      const boxes=[...noGo];
      for(const g of result) {
        const box=g.box;
        if(boxes.some(b=>overlaps(box,b,3))){
          const offsets=[[0,32],[0,-34],[-47,5],[47,5],[-60,-24],[60,-24],[0,62],[0,-65],[-80,32],[80,32]];
          let candidate=null;
          for(const [dx,dy] of offsets){
            const next={x:Math.max(3,Math.min(c.width-box.w-3,box.x+dx)),y:Math.max(3,Math.min(c.height-box.h-4,box.y+dy)),w:box.w,h:box.h};
            if(!boxes.some(b=>overlaps(next,b,3))){candidate=next;break;}
          }
          if(candidate)g.box=candidate;
          else if(!g.active){
            // A fully packed viewport still exposes these homes through the nearest
            // already visible group, rather than hiding a price behind the controls.
            const other=result.filter(x=>x!==g && !x.active && x.placed).sort((a,b)=>Math.hypot(a.sx-g.sx,a.sy-g.sy)-Math.hypot(b.sx-g.sx,b.sy-g.sy))[0];
            if(other){other.members.push(...g.members);other.tag=groupTag(other);g.merged=true;continue;}
          }
        }
        boxes.push(g.box);g.placed=true;
      }
      result=result.filter(g=>!g.merged);
      return {list:result,boxes,count,lockedLabels};
    }
    function showPins(list) {
      const signature=list.map(g=>[g.members[0].id,g.members.length,g.tag.text,g.tag.from?1:0,g.active?1:0,Math.round(g.box.x),Math.round(g.box.y)].join('/')).join('|');
      if(signature===lastPins){groups=list;return;}
      const focused=pins.contains(document.activeElement)?document.activeElement.dataset.anchorId:null;
      groups=list;lastPins=signature;
      const nodes=document.createDocumentFragment();
      list.forEach((g,i)=>{
        const first=g.members[0],multi=g.members.length>1;
        const name=multi?g.members.length+' 处房源':first.name;
        const text=g.tag.text+(g.tag.from?'起':'');
        const b=button('nrm-tag'+(multi?' nrm-cluster':'')+(g.active?' nrm-selected':'')+(g.tag.text==='待询'?' nrm-unpriced':''),'',name+'，'+text+(multi?'，展开选择':'，查看房源'));
        b.dataset.group=String(i);b.dataset.anchorId=first.id;
        b.style.transform='translate('+Math.round(g.box.x)+'px,'+Math.round(g.box.y)+'px)';
        b.style.width=g.box.w+'px';
        if(g.active)b.setAttribute('aria-pressed','true');
        if(multi)b.setAttribute('aria-haspopup','dialog');
        const amount=element('span','nrm-amount',g.tag.text);
        b.append(amount);if(g.tag.from)b.append(element('small','nrm-from','起'));
        if(multi)b.append(element('span','nrm-qty',g.members.length.toLocaleString('en-US')+'处'));
        const idealBottom=g.box.y+g.box.h,tailX=g.sx-g.box.x;
        if(Math.abs(idealBottom+5-g.sy)<4 && tailX>=7 && tailX<=g.box.w-7) b.style.setProperty('--nrm-tail',Math.round(tailX)+'px');
        else b.classList.add('nrm-displaced');
        nodes.append(b);
      });
      pins.replaceChildren(nodes);
      if(focused!=null)Array.from(pins.children).find(x=>x.dataset.anchorId===focused)?.focus({preventScroll:true});
    }
    function pickerFor(g,node) {
      closePicker(false);opener=node;openGroup=g;picker.hidden=false;
      const heading=element('div','nrm-picker-head'),title=element('strong','','附近 '+g.members.length+' 处房源');
      const close=button('nrm-picker-close','','关闭附近房源');close.append(vectorIcon('close'));close.onclick=()=>closePicker(true);
      heading.append(title,close);
      const list=element('div','nrm-options');
      const ordered=[...g.members].sort((a,b)=>(a.price??Infinity)-(b.price??Infinity)||a.name.localeCompare(b.name));
      const appendChunk=(offset)=>{
        list.querySelector('.nrm-more')?.remove();
        for(const p of ordered.slice(offset,offset+30)){
          const row=button('nrm-option','','查看 '+p.name);
          const titleBox=element('span','nrm-option-name',p.name);
          if(p.subtitle)titleBox.append(element('small','',p.subtitle));
          row.append(titleBox,element('strong','',p.price==null?'待询':money.format(p.price)+(p.from||p.maximum>p.price?' 起':'')));
          row.onclick=()=>selectUser(p);list.append(row);
        }
        if(offset+30<ordered.length){
          const more=button('nrm-more','显示更多房源');more.onclick=()=>appendChunk(offset+30);list.append(more);
        }
      };
      appendChunk(0);picker.replaceChildren(heading,list);
      const b=containsBounds(g.members);
      if(c.zoom<MAX_ZOOM-.15 && b && Math.max(b.right-b.left,b.bottom-b.top)*c.factor>1){
        const zoom=button('nrm-picker-zoom','放大这一区域');zoom.onclick=()=>{fitRows(g.members,MAX_ZOOM);surface.focus({preventScroll:true});};picker.append(zoom);
      }
      if(c.width>480){
        const w=Math.min(320,c.width-40),left=Math.max(12,Math.min(c.width-w-53,g.box.x+g.box.w/2-w/2));
        picker.style.left=left+'px';picker.style.width=w+'px';
      }else{picker.style.removeProperty('left');picker.style.removeProperty('width');}
      close.focus({preventScroll:true});
    }
    function mapTiles() {
      const overview=decoded.get('overview');
      if(!overview){loadTile('overview');return {overview:null,tiles:[]};}
      const visible=[];
      if(c.zoom>=11.35){
        const a=toWorld(0,0),b=toWorld(c.width,c.height);
        for(let x=Math.floor(a.x/CELL);x<=Math.floor(b.x/CELL);x++){
          for(let y=Math.floor(a.y/CELL);y<=Math.floor(b.y/CELL);y++){
            const key=x+'-'+y;
            if(!overview.keys.has(key))continue;
            const tile=decoded.get(key);
            if(tile)visible.push(tile);else loadTile(key);
          }
        }
      }
      return {overview,tiles:visible};
    }
    function drawBase(base,ratio) {
      if(!ctx)return;
      const {width:w,height:h}=c;
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);
      if(!base.overview){
        if(fallback.complete&&fallback.naturalWidth){
          const sw=project(-87.56,35.55),ne=project(-86.04,36.69),
            a=screen(sw.x,ne.y),b=screen(ne.x,sw.y);
          ctx.drawImage(fallback,a.x,a.y,b.x-a.x,b.y-a.y);
        }
        return;
      }
      drawVector(ctx,base.overview,c,ratio,true);
      for(const tile of base.tiles){
        ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0);
        const a=screen(tile.ox,tile.oy),side=CELL*c.factor;
        ctx.beginPath();ctx.rect(a.x-.15,a.y-.15,side+.3,side+.3);ctx.clip();
        ctx.fillStyle=paper;ctx.fillRect(a.x-1,a.y-1,side+2,side+2);
        drawVector(ctx,tile,c,ratio,false);ctx.restore();
      }
    }
    function labelStyle(rank) {
      if(rank==='water')return c.zoom>=11.55?['italic 550 11px "DM Sans", Arial, sans-serif','#366b77',3]:null;
      if(rank==='park')return c.zoom>=12.2?['550 11px "DM Sans", Arial, sans-serif','#4b744c',4]:null;
      if(rank==='landmark')return c.zoom>=14.35?['550 11px "DM Sans", Arial, sans-serif','#626c58',5]:null;
      if(rank==='district')return c.zoom>=11.1&&c.zoom<15.6?['650 12px "DM Sans", Arial, sans-serif','#445d50',1]:null;
      if(rank===1) return c.zoom<13.7?['700 '+(c.zoom<10.8?'13':'15')+'px "DM Sans", Arial, sans-serif','#374c44',0]:null;
      if(rank===2) return c.zoom>=9.05&&c.zoom<14?['650 12px "DM Sans", Arial, sans-serif','#456157',1]:null;
      return c.zoom>=10.6&&c.zoom<14.2?['550 11px "DM Sans", Arial, sans-serif','#526558',2]:null;
    }
    function paintLabels(base,occupied,ratio,lockedLabels) {
      if(!ctx||!base.overview)return;
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.textBaseline='middle';ctx.textAlign='center';
      const labels=[],used=new Set();
      for(const v of lockedLabels){
        ctx.font=v.style[0];ctx.lineJoin='round';ctx.strokeStyle='#f9fbf2';ctx.lineWidth=3.5;ctx.strokeText(v.name,v.x,v.y);
        ctx.fillStyle=v.style[1];ctx.fillText(v.name,v.x,v.y);used.add(v.name);
      }
      const cx=c.width/2,cy=c.height/2;
      function offer(x,y,name,style,angle=0,span=Infinity){
        if(x<4||y<8||x>c.width-4||y>c.height-8)return;
        labels.push({x,y,name,style,angle,span,central:Math.abs(x-cx)+Math.abs(y-cy)});
      }
      for(const v of base.overview.text.concat(neighborhoodLabels)){
        const style=labelStyle(v.rank);if(!style)continue;
        const xy=screen(v.x,v.y);offer(xy.x,xy.y,v.name,style);
      }
      const layers=base.tiles.length?base.tiles:[base.overview];
      for(const layer of layers){
        for(const v of layer.streets){
          const highway=v.kind==='h';
          if(highway&&c.zoom<8.6 ||v.kind==='a'&&c.zoom<11.3 ||v.kind==='l'&&c.zoom<14.05)continue;
          const span=v.span*c.factor;
          if(span<(highway?43:62))continue;
          const s=screen(v.x,v.y);
          const st=highway?['650 10px "DM Sans", Arial, sans-serif','#755d32',2.7]:v.kind==='a'?['550 10.5px "DM Sans", Arial, sans-serif','#6b6247',3.7]:['500 10px "DM Sans", Arial, sans-serif','#68736a',5.3];
          offer(s.x,s.y,v.name,st,highway&&/^I-\d/.test(v.name)?0:v.angle,span);
        }
      }
      labels.sort((a,b)=>a.style[2]-b.style[2]||a.central-b.central);
      for(const rec of labels){
        if(used.has(rec.name))continue;
        ctx.font=rec.style[0];
        const width=ctx.measureText(rec.name).width;
        if(width+9>rec.span||width>c.width*.7)continue;
        const sin=Math.abs(Math.sin(rec.angle)),cos=Math.abs(Math.cos(rec.angle));
        const boxW=width*cos+13*sin+7,boxH=width*sin+13*cos+3;
        const box={x:rec.x-boxW/2,y:rec.y-boxH/2,w:boxW,h:boxH};
        if(box.x<3||box.y<2||box.x+box.w>c.width-3||box.y+box.h>c.height-2||occupied.some(v=>overlaps(box,v,3)))continue;
        ctx.save();ctx.translate(rec.x,rec.y);ctx.rotate(rec.angle);ctx.lineJoin='round';
        ctx.strokeStyle='rgba(249,251,242,.94)';ctx.lineWidth=3.2;ctx.strokeText(rec.name,0,0);ctx.fillStyle=rec.style[1];ctx.fillText(rec.name,0,0);ctx.restore();
        used.add(rec.name);occupied.push(box);
      }
    }
    function drawAnchors(list,ratio) {
      if(!ctx)return;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      const cells=new Set();
      ctx.beginPath();
      for(const g of list){
        if(g.members.length<2)continue;
        for(const p of g.members){
          const pos=screen(p.x,p.y),key=Math.floor(pos.x/4)+':'+Math.floor(pos.y/4);
          if(cells.has(key))continue;cells.add(key);
          ctx.moveTo(pos.x+1.55,pos.y);ctx.arc(pos.x,pos.y,1.55,0,Math.PI*2);
        }
      }
      ctx.fillStyle='rgba(56,104,78,.42)';ctx.fill();
      ctx.lineWidth=1.15;ctx.strokeStyle='#53745d';ctx.fillStyle='#357156';
      for(const g of list){
        const box=g.box,bottom=box.y+box.h;
        if(Math.abs(bottom+5-g.sy)<5&&g.sx>=box.x+5&&g.sx<=box.x+box.w-5)continue;
        const x=Math.max(box.x+3,Math.min(box.x+box.w-3,g.sx)),y=Math.max(box.y+2,Math.min(bottom-2,g.sy));
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(g.sx,g.sy);ctx.stroke();
        ctx.beginPath();ctx.arc(g.sx,g.sy,2.1,0,Math.PI*2);ctx.fill();
      }
    }
    function updateScale() {
      const {lat}=geographic(c.center.x,c.center.y),meters=Math.cos(lat*Math.PI/180)*40075016.69/(256*2**c.zoom);
      const scales=[[15.24,'50 ft'],[30.48,'100 ft'],[76.2,'250 ft'],[152.4,'500 ft'],[304.8,'1,000 ft'],[402.336,'¼ mi'],[804.672,'½ mi'],[1609.344,'1 mi'],[3218.688,'2 mi'],[8046.72,'5 mi'],[16093.44,'10 mi'],[32186.88,'20 mi']];
      const choice=scales.filter(v=>v[0]/meters<=73).at(-1)||scales[0];
      scale.style.width=Math.round(choice[0]/meters)+'px';scaleText.textContent=choice[1];
    }
    function updateEmpty(n) {
      const mode=!places.length?'no-places':!n?'outside':'';
      if(empty.dataset.mode===mode)return;
      empty.dataset.mode=mode;empty.replaceChildren();empty.hidden=!mode;
      if(mode==='no-places')empty.append(element('span','','当前筛选没有可定位房源'));
      else if(mode==='outside'){
        empty.append(element('span','','当前地图范围内没有筛选房源'));
        const b=button('nrm-reframe','显示房源位置');b.onclick=fit;empty.append(b);
      }
    }
    function render() {
      frame=0;
      if(destroyed||!c.width||!c.height)return;
      clampView();
      const ratio=Math.min(2,window.devicePixelRatio||1),cw=Math.round(c.width*ratio),ch=Math.round(c.height*ratio);
      if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
      const base=mapTiles(),active=visibleGroups();
      drawBase(base,ratio);drawAnchors(active.list,ratio);paintLabels(base,active.boxes,ratio,active.lockedLabels);
      showPins(active.list);updateScale();updateEmpty(active.count);
      controlNodes.plus.disabled=c.zoom>=MAX_ZOOM-.001;controlNodes.minus.disabled=c.zoom<=MIN_ZOOM+.001;
      const view=c.center.x.toFixed(2)+','+c.center.y.toFixed(2)+','+c.zoom.toFixed(3)+','+c.width+','+c.height;
      if(view!==lastView){
        lastView=view;clearTimeout(viewTimer);
        if(typeof options.onViewChange==='function')
          viewTimer=setTimeout(()=>{if(!destroyed)options.onViewChange({bounds:viewBounds(),zoom:c.zoom});},80);
      }
    }
    function resize() {
      const w=Math.round(root.clientWidth),h=Math.round(root.clientHeight);
      if(!w||!h || (hasSized&&w===c.width&&h===c.height))return;
      const first=!hasSized;hasSized=true;c.width=w;c.height=h;
      if(first&&fitOnResize){fitOnResize=false;fit();}
      else if(first&&focusId==null)home();
      if(focusId!=null){const id=focusId;focusId=null;select(id,{focus:true});}
      clampView();lastPins='';schedule();
    }
    function hasControl(target) {return !!target.closest('.nrm-controls,.nrm-picker,.nrm-credit,.nrm-reframe');}
    function localXY(event) {const rect=surface.getBoundingClientRect();return {x:event.clientX-rect.left,y:event.clientY-rect.top};}
    function beginGesture(){
      const all=Array.from(pointers.values());
      if(all.length>=2){
        const a=all[0],b=all[1],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
        gesture={count:2,distance:Math.hypot(a.x-b.x,a.y-b.y),zoom:c.zoom,anchor:toWorld(mid.x,mid.y)};
        closePicker(false);ignoredClick=true;root.classList.add('nrm-dragging');
      }else if(all.length===1){
        gesture={count:1,point:all[0],center:{...c.center}};
      }else{gesture=null;root.classList.remove('nrm-dragging');}
    }
    on(surface,'pointerdown',event=>{
      if(event.button!==0&&event.pointerType==='mouse')return;
      if(hasControl(event.target))return;
      if(!pointers.size)ignoredClick=false;
      pointers.set(event.pointerId,localXY(event));beginGesture();
      if(!event.target.closest('.nrm-tag')){
        closePicker(false);surface.focus({preventScroll:true});surface.setPointerCapture(event.pointerId);
      }
    });
    on(surface,'pointermove',event=>{
      if(!pointers.has(event.pointerId)||!gesture)return;
      const p=localXY(event);pointers.set(event.pointerId,p);
      if(gesture.count===2&&pointers.size>=2){
        const [a,b]=Array.from(pointers.values()),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
        const distance=Math.hypot(b.x-a.x,b.y-a.y);
        if(distance>1&&gesture.distance>1){
          c.zoom=gesture.zoom+Math.log2(distance/gesture.distance);clampView();
          c.center={x:gesture.anchor.x-(mx-c.width/2)/c.factor,y:gesture.anchor.y-(my-c.height/2)/c.factor};
        }
      }else{
        const dx=p.x-gesture.point.x,dy=p.y-gesture.point.y;
        if(!ignoredClick&&Math.hypot(dx,dy)<4)return;
        if(!ignoredClick){closePicker(false);surface.setPointerCapture(event.pointerId);}
        ignoredClick=true;root.classList.add('nrm-dragging');
        c.center={x:gesture.center.x-dx/c.factor,y:gesture.center.y-dy/c.factor};
      }
      clampView();schedule();
    });
    function finishGesture(event) {
      if(!pointers.has(event.pointerId))return;
      pointers.delete(event.pointerId);
      if(surface.hasPointerCapture(event.pointerId))surface.releasePointerCapture(event.pointerId);
      beginGesture();
    }
    on(window,'pointerup',finishGesture);on(window,'pointercancel',finishGesture);
    on(surface,'click',event=>{
      if(ignoredClick && event.detail!==0){event.preventDefault();return;}
      const tag=event.target.closest('.nrm-tag');if(!tag)return;
      const g=groups[Number(tag.dataset.group)];if(!g)return;
      if(g.members.length===1)selectUser(g.members[0]);else pickerFor(g,tag);
    });
    on(surface,'dblclick',event=>{
      if(event.target.closest('.nrm-tag'))return;
      event.preventDefault();const p=localXY(event);setZoom(c.zoom+1,p.x,p.y);
    });
    on(surface,'wheel',event=>{
      if(!event.ctrlKey&&!event.metaKey&&!surface.contains(document.activeElement))return;
      event.preventDefault();const p=localXY(event);
      const amount=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?c.height:1);
      setZoom(c.zoom-Math.max(-1.25,Math.min(1.25,amount*.006)),p.x,p.y);
    },{passive:false});
    on(root,'keydown',event=>{
      if(event.key==='Escape'&&!picker.hidden){event.preventDefault();closePicker(true);return;}
      if(!surface.contains(event.target)||!c.width)return;
      const offset=event.shiftKey?165:65;
      if(event.key==='+'||event.key==='=')setZoom(c.zoom+1);
      else if(event.key==='-')setZoom(c.zoom-1);
      else if(event.key==='Home')home();
      else if(event.key==='End')fit();
      else if(event.key.startsWith('Arrow')){
        const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
        if(!vector)return;c.center.x+=offset*vector[0]/c.factor;c.center.y+=offset*vector[1]/c.factor;clampView();schedule();
      }else return;
      event.preventDefault();
    });
    on(controls,'click',event=>{
      const action=event.target.closest('button')?.dataset.action;if(!action)return;
      if(action==='plus')setZoom(c.zoom+1);else if(action==='minus')setZoom(c.zoom-1);else if(action==='fit')fit();else home();
    });
    on(root,'focusout',event=>{
      if(!picker.hidden&&event.relatedTarget&&!root.contains(event.relatedTarget))closePicker(false);
    });
    const observe=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
    observe?.observe(root);if(!observe)on(window,'resize',resize);
    listeners.add(schedule);clampView();resize();loadTile('overview');
    return {
      setPlaces(rows,{fit:shouldFit=false}={}) {
        places=normalizePlaces(rows);index=new Map(places.map(p=>[p.id,p]));
        if(!index.has(selected))selected=null;
        closePicker(false);lastPins='';if(shouldFit)fit();else schedule();
      },
      select,fit,home,resize,
      destroy() {
        if(destroyed)return;destroyed=true;
        listeners.delete(schedule);observe?.disconnect();cleanups.forEach(fn=>fn());cancelAnimationFrame(frame);clearTimeout(viewTimer);
        fallback.onload=null;root.remove();
      },
    };
  }
  window.NashRentalMap=Object.freeze({mount,registerTile});
})();
