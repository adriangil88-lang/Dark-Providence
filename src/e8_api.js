/* ===== API pública ===== */
Game.prototype.view = function () { return this.s; };
Game.replay = function (opts, responses) { const g = new Game(opts); for (const r of responses) g.respond(r); return g; };
const API = { Game, D, CITIES, NC, ROUTES, ADJ, defOf, hasMythos, TRACK_END, VP_BY_IDX, END_VP, CID, WEEKDAYS, CULT_PATH, pathCost, cardActs, amtOf };
