const{generateId}=require('../utils/helpers');const GameConfig=require('../constants/GameConfig');
class GridSystem{
constructor(rows,cols){this.rows=rows;this.cols=cols;this.grid=[];for(let r=0;r<rows;r++){this.grid[r]=[];for(let c=0;c<cols;c++)this.grid[r][c]=null;}}
addShip(level){for(let r=0;r<this.rows;r++)for(let c=0;c<this.cols;c++)if(!this.grid[r][c]){const s={id:generateId(),level};this.grid[r][c]=s;return s;}return null;}
removeShip(r,c){if(!this._v(r,c))return null;const s=this.grid[r][c];this.grid[r][c]=null;return s;}
mergeShips(fr,fc,tr,tc){if(!this._v(fr,fc)||!this._v(tr,tc))return{success:false,message:'Invalid'};if(fr===tr&&fc===tc)return{success:false,message:'Same cell'};const a=this.grid[fr][fc],b=this.grid[tr][tc];if(!a||!b)return{success:false,message:'Empty cell'};if(a.level!==b.level)return{success:false,message:`L${a.level}!=L${b.level}`};const nl=a.level+1;if(nl>GameConfig.MAX_POSSIBLE_SHIP_LEVEL)return{success:false,message:'Max level'};this.grid[fr][fc]=null;this.grid[tr][tc]={id:generateId(),level:nl};console.log(`[GridSystem] Merge! Level ${a.level} + Level ${b.level} = Level ${nl}`);return{success:true,message:`Level ${nl}`,newLevel:nl};}
moveShip(fr,fc,tr,tc){if(!this._v(fr,fc)||!this._v(tr,tc))return false;const s=this.grid[fr][fc];if(!s||this.grid[tr][tc])return false;this.grid[fr][fc]=null;this.grid[tr][tc]=s;return true;}
getShipAt(r,c){return this._v(r,c)?this.grid[r][c]:null;}
getMaxLevel(){let m=0;for(let r=0;r<this.rows;r++)for(let c=0;c<this.cols;c++)if(this.grid[r][c]&&this.grid[r][c].level>m)m=this.grid[r][c].level;return m;}
getEmptyCellCount(){let n=0;for(let r=0;r<this.rows;r++)for(let c=0;c<this.cols;c++)if(!this.grid[r][c])n++;return n;}
getGridSnapshot(){return this.grid.map(r=>r.map(c=>c?{...c}:null));}
_v(r,c){return r>=0&&r<this.rows&&c>=0&&c<this.cols;}}
module.exports=GridSystem;