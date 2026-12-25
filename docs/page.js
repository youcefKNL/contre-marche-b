// Le bouton Android n'apparaît que si un fichier est vraiment publié. Sur téléphone, son système passe en premier.
if(/android/i.test(navigator.userAgent))document.querySelector('.deux').prepend(document.querySelector('#android'));
fetch('https://api.github.com/repos/youcefKNL/contre-marche-b/releases/latest').then(r=>r.ok?r.json():null).then(v=>{
  const f=v?.assets?.find(a=>a.name==='contre-marche-b.apk');if(!f?.browser_download_url.startsWith('https://github.com/youcefKNL/contre-marche-b/'))return;
  document.querySelector('#lienApk').href=f.browser_download_url;document.querySelector('#versionApk').textContent=`Version ${v.tag_name}`;
  document.querySelector('#apk').hidden=false;document.querySelector('#sansApk').hidden=true}).catch(()=>{});
