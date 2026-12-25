// Sur téléphone Android, son système passe en premier.
if(/android/i.test(navigator.userAgent))document.querySelector('.deux').prepend(document.querySelector('#android'));
