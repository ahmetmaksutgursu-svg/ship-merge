function formatNumber(n){if(n<1e3)return Math.floor(n).toString();if(n<1e6)return(n/1e3).toFixed(1)+'K';if(n<1e9)return(n/1e6).toFixed(1)+'M';return(n/1e9).toFixed(1)+'B';}
function formatTime(s){const m=Math.floor(s/60);const ss=s%60;return m.toString().padStart(2,'0')+':'+ss.toString().padStart(2,'0');}
function generateId(){return Date.now().toString(36)+Math.random().toString(36).substring(2,8);}
function rollChance(c){return Math.random()<c;}
module.exports={formatNumber,formatTime,generateId,rollChance};