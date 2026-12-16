/* Race rules and scheduling. All distances are in track markings. */
(function (root) {
  'use strict';
  const tracks = [
    {name:'Palm Bay', pace:[2, 1, 3, 2, 2], lengths:[4, 4, 5, 5, 6], level:'Easy', min:4, max:6},
    {name:'Sunset Mesa', pace:[3, 2, 2, 3, 3], lengths:[5, 5, 6, 6, 8], level:'Medium', min:4, max:9},
    {name:'Neon City', pace:[2, 3, 3, 2, 4], lengths:[5, 6, 7, 8, 10], level:'Hard', min:5, max:13}
  ];
  // Advanced levels have independent decks and reuse the three environments.
  for (const [name,level,lengths] of [
    ['Twin Peaks','Word parts',[7,7,8,9,10]],
    ['Echo Ridge','Silent letters',[6,6,7,7,8]],
    ['Shift City','Endings',[8,9,9,10,12]],
    ['Fog Harbor','Tricky vowels',[8,8,9,10,11]],
    ['Star Summit','Scholar',[10,11,12,13,14]],
    ['Cipher Bay','Hidden sounds',[6,7,7,8,10]],
    ['Flux Ridge','Word changes',[7,8,9,10,11]],
    ['Atlas City','Academic words',[8,9,10,11,12]],
    ['Helix Port','Ancient roots',[8,9,10,12,13]],
    ['Apex Peak','Mastery',[9,11,13,15,17]]
  ]) {
    tracks.push({name,level,lengths,stage:tracks.length+1,min:5,max:18,pace:[2,3,3,2,4]});
  }
  const GAP = 20;
  const empty = () => ({laps:0, trophies:[], best:[], history:{}, track:0, race:null});
  const total = values => values.reduce((a,b) => a+b, 0);
  class Rally {
    constructor(words, saved, random=Math.random) {
      this.words = new Map(words.map(w => [w.word,w]));
      this.random = random;
      this.data = saved || empty();
      for (const i of tracks.keys()) {
        this.data.trophies[i] ??= 0;
        this.data.best[i] ??= 0;
      }
      this.data.paused ??= {};
      this.race = this.data.race;
    }
    get current() { return this.race && this.words.get(this.race.list[this.race.turns.length]); }
    get finished() { return this.race?.turns.length === 5; }
    get player() { return total(this.race.turns.map(t => t.points)); }
    get byte() { return total(this.track.pace.slice(0, this.race.turns.length)); }
    // Byte marks its two hardest predictions. Waiting for those turns makes
    // a clean boost worth more, but it is riskier than spending on a sure word.
    get star() { return this.race.stars.includes(this.race.turns.length); }
    get power() { return this.star ? 5 : 4; }
    get track() { return tracks[this.data.track]; }
    get remaining() { return 2 - this.race.turns.filter(t => t.boosted).length; }
    get clean() { return !this.race.errors && !this.race.hinted; }

    // Keep a long cooldown even across tracks. Allow one delayed comeback per race.
    deal() {
      const {history, laps} = this.data;
      const reserved = new Set(Object.values(this.data.paused).flatMap(r => r.list.slice(r.turns.length)));
      const pool = Array.from(this.words.values()).filter(w =>
        w.stage === this.track.stage && !reserved.has(w.word) && w.word.length >= this.track.min && w.word.length <= this.track.max &&
        (!history[w.word] || laps - history[w.word].last >= GAP));
      const due = pool.filter(w => history[w.word]?.repair)
        .sort((a,b) => history[a.word].last - history[b.word].last);
      const list = [], families = new Set();
      const weak = new Set(Object.keys(history).filter(k => history[k].repair).map(k => this.words.get(k)?.tag));
      for (const [i,len] of this.track.lengths.entries()) {
        const score = w => {
          const stats = history[w.word];
          // Prioritize unseen words, vary patterns, probe a missed family on a new example.
          return (stats ? 30 + stats.seen * 4 : 0) + Math.abs(w.word.length - len) * 1.5
            + (families.has(w.tag) ? 3 : 0) - (weak.has(w.tag) ? 1 : 0)
            + this.random() * 2.3;
        };
        const reserve = due[0];
        const candidates = pool.filter(w => !list.includes(w.word) && w !== reserve);
        // Keep the last bend challenging, even when all remaining long words
        // have been seen before. Never relax the recent-word exclusion.
        const eligible = this.track.stage ? candidates : candidates.filter(w => Math.abs(w.word.length-len) <= (len>=10 ? 3 : 1));
        const ranked = (eligible.length ? eligible : candidates)
          .map(w => [score(w),w]).sort((a,b) => a[0] - b[0]);
        const chosen = (i === 3 && reserve) || ranked[0]?.[1];
        if (!chosen) throw new Error('Deck too small for cooldown');
        list.push(chosen.word);
        families.add(chosen.tag);
      }
      return list;
    }
    pause() {
      if (!this.current) return;
      this.data.paused[this.data.track] = this.race;
      this.data.race = this.race = null;
    }
    start(track) {
      if (this.race && !this.finished) return false;
      if (!tracks[track]) return false;
      delete this.data.grid;
      this.data.track = track;
      if (this.data.paused[track]) {
        this.data.race = this.race = this.data.paused[track];
        delete this.data.paused[track];
        return true;
      }
      const list = this.deal();
      const risk = i => {
        const word = list[i];
        const tag = this.words.get(word).tag;
        const misses = Object.keys(this.data.history).filter(k =>
          this.data.history[k].repair && this.words.get(k)?.tag === tag).length;
        return word.length + (this.data.history[word]?.repair ? 3 : 0) + Math.min(2,misses);
      };
      const stars = [risk(2) > risk(3) ? 2 : 3, 4];
      this.data.race = this.race = {list, stars, turns:[], ...this.fresh()};
      return true;
    }
    fresh() { return {boost:false, savedBoost:false, errors:0, hinted:false, draft:'', lastGuess:''}; }
    toggle() {
      if (!this.current || !this.clean || this.remaining <= 0) return false;
      return this.race.boost = !this.race.boost;
    }
    help() {
      if (!this.current) return;
      this.race.hinted = true;
      this.race.boost = false;
    }
    submit(raw) {
      const text = raw.trim().toLowerCase(), r = this.race;
      if (!this.current || !/^[a-z]+$/.test(text)) return null;
      const word = this.current.word;
      if (text !== word) {
        if (r.boost) r.savedBoost = true;
        r.boost = false;
        r.errors++;
        r.lastGuess = r.draft = text;
        return false;
      }
      const d = this.data;
      const old = d.history[word];
      const turn = {word, clean:this.clean, hinted:r.hinted, errors:r.errors,
        boosted:r.boost, comeback:!!old?.repair && this.clean,
        points:r.boost ? this.power : this.clean ? 3 : 1};
      r.turns.push(turn);
      d.history[word] = {last:++d.laps, seen:(old?.seen || 0)+1, repair:!turn.clean};
      Object.assign(r, this.fresh());
      if (this.finished) {
        d.best[d.track] = Math.max(d.best[d.track],this.player);
        if (this.player > this.byte) d.trophies[d.track]++;
      }
      return turn;
    }
  }
  Rally.tracks = tracks;
  Rally.gap = GAP;
  root.Rally = Rally;
  if (typeof module !== 'undefined') module.exports = Rally;
})(globalThis);
