const{generateId}=require('../utils/helpers');const GameConfig=require('../constants/GameConfig');
const CS={PENDING:'pending',OPENING:'opening',READY:'ready',COLLECTED:'collected'};
class ChestSystem{
constructor(gm){this.gameManager=gm;this.chests=[];}
rollForChestDrop(){if(this.chests.length>=GameConfig.MAX_PENDING_CHESTS)return;const t=this.gameManager.shipsOnTrack;if(!t.length)return;const ch=1-Math.pow(1-GameConfig.CHEST_DROP_CHANCE_PER_SECOND,t.length);if(Math.random()<ch)this._create();}
_create(){this.chests.push({id:generateId(),state:CS.PENDING,remainingSeconds:GameConfig.CHEST_TIMER_SECONDS,rewardLevel:null});console.log('[ChestSystem] Chest found!');}
startOpening(id){const c=this._f(id);if(!c)return{success:false,message:'Not found'};if(c.state!==CS.PENDING)return{success:false,message:'Already '+c.state};if(this.chests.find(x=>x.state===CS.OPENING))return{success:false,message:'Already opening one'};c.state=CS.OPENING;c.remainingSeconds=GameConfig.CHEST_TIMER_SECONDS;console.log('[ChestSystem] Opening...');return{success:true,message:'Opening!'};}
skipTimer(id){const c=this._f(id);if(!c)return{success:false,message:'Not found'};if(c.state!==CS.OPENING)return{success:false,message:'Not opening'};const cost=GameConfig.CHEST_SKIP_DIAMOND_COST;if(!this.gameManager.spendDiamonds(cost))return{success:false,message:'No diamonds'};c.remainingSeconds=0;c.state=CS.READY;console.log('[ChestSystem] Skipped!');return{success:true,message:'Skipped!'};}
calculateRewardLevel(){return Math.max(1,this.gameManager.maxShipLevel-GameConfig.CHEST_LEVEL_OFFSET);}
collectReward(id){const c=this._f(id);if(!c)return{success:false,message:'Not found'};if(c.state!==CS.READY)return{success:false,message:'Not ready'};const rl=this.calculateRewardLevel();c.rewardLevel=rl;if(!this.gameManager.placeShipFromChest(rl))return{success:false,message:'Grid full'};c.state=CS.COLLECTED;this.chests=this.chests.filter(x=>x.id!==id);console.log('[ChestSystem] Level '+rl+' ship!');return{success:true,message:'Level '+rl,rewardLevel:rl};}
tick(){for(const c of this.chests)if(c.state===CS.OPENING){c.remainingSeconds--;if(c.remainingSeconds<=0){c.remainingSeconds=0;c.state=CS.READY;console.log('[ChestSystem] Ready!');}}}
getChestStates(){return this.chests.map(c=>({id:c.id,state:c.state,remainingSeconds:c.remainingSeconds,rewardLevel:c.rewardLevel}));}
getPendingCount(){return this.chests.filter(c=>c.state===CS.PENDING).length;}
isAnyOpening(){return this.chests.some(c=>c.state===CS.OPENING);}
_f(id){return this.chests.find(c=>c.id===id);}}
ChestSystem.CHEST_STATE=CS;module.exports=ChestSystem;