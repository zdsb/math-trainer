'use strict';
// Єдині налаштування для всього сайту. Порожній footerText приховує нижній напис.
window.MathTrainerSettings={
 buildVersion:"011",
 footerText:'Навчальні матеріали сайту розроблено з урахуванням шкільної програми з математики, затвердженої Міністерством освіти України.',
 scoring:{
 initial:{name:'Початковий',weight:1,required:true,color:'#56cfa6'},
 medium:{name:'Середній',weight:2,required:true,color:'#679ef1'},
 sufficient:{name:'Достатній',weight:3,required:true,color:'#b19ae8'},
 high:{name:'Високий',weight:4,required:false,color:'#e4bc77'},
 club:{name:'Олімпіадний / гуртковий',weight:5,required:false,color:'#e9a2c7'}
 }
};
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('[data-build-version]').forEach(el=>el.textContent='Версія '+window.MathTrainerSettings.buildVersion);
 const footer=document.querySelector('[data-global-footer]');
 if(footer){footer.textContent=window.MathTrainerSettings.footerText;footer.hidden=!window.MathTrainerSettings.footerText||location.pathname.includes("/interactive/")||window.top!==window;}
});
