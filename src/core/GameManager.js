const GameConfig=require('../constants/GameConfig');const GridSystem=require('./GridSystem');const ChestSystem=require('./ChestSystem');
class GameManager{
constructor(){this.coins=GameConfig.STARTING_COINS;this.diamonds=GameConfig.STARTING_DIAMONDS;this.gridSystem=new GridSystem(GameConfig.GRID_ROWS,GameConfig.GRID_COLS);this.chestSystem=new ChestSystem(this);this.maxShipLevel=0;this.totalShipsPurchased=0;this.totalCoinsEarned=0;this.shipsOnTrack=[];this._listeners=[];this._tickInterval=null;}
subscribe(l){this._listeners.push(l);l(this.getState());return()=>{this._listeners=this._listeners.filter(x=>x!==l);};}
_notifyListeners(){const s=this.getState();this._listeners.forEach(l=>l(s));}
getState(){return{coins:this.coins,diamonds:this.diamonds,maxShipLevel:this.maxShipLevel,grid:this.gridSystem.getGridSnapshot(),shipsOnTrack:[...this.shipsOnTrack],chests:this.chestSystem.getChestStates(),coinsPerSecond:this._cps(),nextShipCost:GameConfig.getShipCost(this.totalShipsPurchased),totalShipsPurchased:this.totalShipsPurchased};}
startGameLoop(){if(this._tickInterval)return;this._tickInterval=setInterval(()=>this._gameTick(),GameConfig.GAME_TICK_MS);}
stopGameLoop(){if(this._tickInterval){clearInterval(this._tickInterval);this._tickInterval=null;}}
_gameTick(){const c=this._cps();if(c>0){this.coins+=c;this.totalCoinsEarned+=c;}this.chestSystem.tick();if(this.shipsOnTrack.length>0)this.chestSystem.rollForChestDrop();this._notifyListeners();}
_cps(){let t=0;for(const s of this.shipsOnTrack)t+=GameConfig.getCoinRate(s.level);return t;}
buyShip(){const cost=GameConfig.getShipCost(this.totalShipsPurchased);if(this.coins<cost)return{success:false,message:'No coins'};const p=this.gridSystem.addShip(1);if(!p)return{success:false,message:'Grid full'};this.coins-=cost;this.totalShipsPurchased++;this._upMax();this._notifyListeners();return{success:true,message:'Bought!'};}
mergeShips(fr,fc,tr,tc){const r=this.gridSystem.mergeShips(fr,fc,tr,tc);if(r.success){this._upMax();this._notifyListeners();}return r;}
moveShipToTrack(r,c){const s=this.gridSystem.removeShip(r,c);if(!s)return{success:false,message:'Empty'};this.shipsOnTrack.push(s);this._notifyListeners();return{success:true,message:'Sent to track'};}
placeShipFromChest(l){const p=this.gridSystem.addShip(l);if(p){this._upMax();this._notifyListeners();}return p;}
spendDiamonds(a){if(this.diamonds<a)return false;this.diamonds-=a;this._notifyListeners();return true;}
addDiamonds(a){this.diamonds+=a;this._notifyListeners();}
_upMax(){let m=0;const gm=this.gridSystem.getMaxLevel();if(gm>m)m=gm;for(const s of this.shipsOnTrack)if(s.level>m)m=s.level;this.maxShipLevel=m;}
reset(){this.stopGameLoop();this.coins=GameConfig.STARTING_COINS;this.diamonds=GameConfig.STARTING_DIAMONDS;this.maxShipLevel=0;this.totalShipsPurchased=0;this.totalCoinsEarned=0;this.shipsOnTrack=[];this.gridSystem=new GridSystem(GameConfig.GRID_ROWS,GameConfig.GRID_COLS);this.chestSystem=new ChestSystem(this);this._notifyListeners();}}
module.exports=GameManager;