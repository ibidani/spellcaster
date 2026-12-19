(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const input = $('answer'), dialog = document.querySelector('dialog');
  const store = 'spellcaster.rally.v3';
  const deck = [...WORDS, ...EXTRA_WORDS];
  let saved;
  try { saved = JSON.parse(localStorage.getItem(store)); } catch {}
  const game = new Rally(deck, saved);
  const data = game.data;
  let track = data.track, voice, moving = false;
  const say = text => $('message').textContent = text;
  const effect = name => { if (!data.quiet) sfx(name); };
  function save() {
    try { localStorage.setItem(store, JSON.stringify(data)); }
    catch { $('storage').textContent = 'Keep this page open. Saving is unavailable.'; }
  }
  function stopVoice() {
    voice?.pause();
    voice = null;
    $('listen').classList.remove('pressed');
    $('sentence').classList.remove('pressed');
  }
  function hear(sentence=false) {
    if (!game.current || moving) return;
    stopVoice();
    const word = game.current.word;
    const path = (sentence ? 'sentences/' : 'audio/') + word + '.mp3';
    const audio = voice = new Audio(globalThis.recordings?.[path] || path);
    audio.preservesPitch = true;
    audio.playbackRate = sentence
      ? (data.slowVoice ? 0.85 : 1)
      : (data.slowVoice ? 0.70 : 0.80);
    $(sentence ? 'sentence' : 'listen').classList.add('pressed');
    audio.onended = () => { if (audio === voice) stopVoice(); };
    audio.play().catch(() => {
      if (audio !== voice) return;
      stopVoice();
      say('Tap the speaker again, or try a hint.');
    });
  }
  $('listen').onclick = () => { hear(); input.focus({preventScroll:true}); };
  $('sentence').onclick = () => { hear(true); input.focus({preventScroll:true}); };
  $('sound').setAttribute('aria-pressed', String(!data.quiet));
  $('sound').onclick = () => {
    data.quiet = !data.quiet;
    $('sound').setAttribute('aria-pressed', String(!data.quiet));
    save();
    effect('clean');
  };
  $('slowVoice').checked = !!data.slowVoice;
  $('slowVoice').onchange = () => {
    data.slowVoice = $('slowVoice').checked;
    save();
  };
  const native = $('nativeKeyboard');
  const builtIn = $('builtInKeyboard');
  function applyKeyboard() {
    const useNative = data.nativeKeyboard === true;
    native.checked = useNative;
    builtIn.checked = !useNative;
    input.inputMode = useNative ? 'text' : 'none';
    $('keys').hidden = useNative;
    $('keyboardNote').textContent = useNative
      ? 'Tap the answer box to use your device keyboard.'
      : 'Use the letter buttons in the game.';
  }
  applyKeyboard();
  native.onchange = builtIn.onchange = () => {
    data.nativeKeyboard = native.checked;
    applyKeyboard();
    save();
    fitKeyboard();
  };

  // Mobile keyboards typically shrink the visual viewport, leaving the layout intact.
  const viewport = window.visualViewport;
  function fitKeyboard() {
    const open = native.checked && viewport && viewport.scale === 1 &&
      innerHeight - viewport.height > 100 && document.body.dataset.mode === 'race';
    document.body.classList.toggle('typing', !!open);
    if (!open) document.body.style.removeProperty('--visible-height');
    if (open) document.body.style.setProperty('--visible-height', viewport.height + 'px');
    if (open && document.activeElement === input) {
      const rect = $('pit').getBoundingClientRect();
      const target = rect.height <= viewport.height ? rect : $('line').getBoundingClientRect();
      const bottom = viewport.offsetTop + viewport.height;
      if (target.bottom > bottom) window.scrollBy(0, target.bottom - bottom);
      else if (target.top < viewport.offsetTop) window.scrollBy(0, target.top - viewport.offsetTop);
    }
  }
  viewport?.addEventListener('resize', fitKeyboard);
  input.addEventListener('focus', fitKeyboard);
  // Keep focus between turns so the phone keyboard stays open.
  input.onbeforeinput = e => { if (moving) e.preventDefault(); };
  function showDialog(lesson) {
    $('rules').hidden = lesson;
    $('lesson').hidden = !lesson;
    $('dialogTitle').textContent = lesson ? 'Take a look' : 'How to race';
    $('close').textContent = lesson ? 'Hide & try' : 'Got it';
    if (lesson) {
      game.help();
      save();
      strategy();
      $('chunks').replaceChildren(...game.current.parts.map(part => {
        const span = document.createElement('span');
        span.textContent = part;
        return span;
      }));
      $('tip').textContent = game.current.tip;
    }
    dialog.showModal();
    $('close').focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  $('about').onclick = () => { if (!moving) showDialog(false); };
  $('hint').onclick = () => { if (!moving) showDialog(true); };
  dialog.onclose = () => {
    $('chunks').replaceChildren();
    $('tip').textContent = '';
    if (game.current && !moving) input.focus({preventScroll:true});
  };
  function mode(name) {
    document.body.dataset.mode = name;
    if (name !== 'race') document.body.classList.remove('typing');
    $('select').hidden = $('lobby').hidden = name !== 'grid';
    $('hud').hidden = name === 'grid';
    $('pit').hidden = name !== 'race';
    $('results').hidden = name !== 'results';
    $('cups').textContent = data.trophies.reduce((a,b) => a+b,0);
  }
  $('myCar').querySelector('.sprite').innerHTML = kart(false);
  $('byteCar').querySelector('.sprite').innerHTML = kart(true);
  function grid(index) {
    if (game.current) return;
    document.body.classList.remove('charged','turbo');
    mode('grid');
    track = (index + Rally.tracks.length) % Rally.tracks.length;
    data.grid = track;
    save();
    window.rally3D?.update(track % 3,'grid',0,0,false);
    const course = Rally.tracks[track];
    $('horizon').innerHTML = scenery(track % 3);
    $('track').textContent = course.name;
    $('level').textContent = course.level;
    $('best').textContent = 'Level ' + (track+1) + '/' + Rally.tracks.length + (data.best[track] ? ' · Best ' + data.best[track] : '');
    const paused = data.paused[track];
    $('startLabel').textContent = paused ? 'Resume race' : 'Start race';
    $('target').textContent = paused ? 'Saved at word ' + (paused.turns.length+1) + ' of 5.' : 'Beat ' + course.pace.reduce((a,b) => a+b,0) + ' points!';
    $('tracks').replaceChildren(...Rally.tracks.map((_,i) => {
      const dot = document.createElement('i');
      if (i === track) dot.className = 'active';
      return dot;
    }));
  }
  $('prev').onclick = () => grid(track-1);
  $('next').onclick = () => grid(track+1);
  let returnToGrid = false;
  function chooseTrack() {
    if (moving) { returnToGrid = true; return; }
    stopVoice();
    game.pause();
    grid(track);
    $('start').focus({preventScroll:true});
  }
  $('home').onclick = $('change').onclick = chooseTrack;
  function start() {
    if (moving) return;
    if (!game.start(track)) return;
    effect('start');
    save();
    turn(true);
  }
  $('start').onclick = $('again').onclick = start;
  function score() {
    window.rally3D?.update(track % 3,document.body.dataset.mode,game.player,game.byte,false);
    $('youScore').textContent = game.player;
    $('byteScore').textContent = game.byte;
    // On the last move pan to the flag, keeping the actual gap intact.
    const offset = game.finished ? 19 - Math.max(game.player,game.byte) : 0;
    $('myCar').style.setProperty('--pos', game.player + offset);
    $('byteCar').style.setProperty('--pos', game.byte + offset);
    const n = game.race.turns.length;
    $('wordNo').textContent = game.finished ? 'FINISH' : 'WORD ' + (moving ? n : n+1) + ' / 5';
    $('dots').replaceChildren(...Array.from({length:5},(_,i) => {
      const dot = document.createElement('i');
      dot.className = i<n ? 'filled' : i===n && !moving ? 'now' : '';
      if (game.race.stars.includes(i)) {
        dot.classList.add('star');
        dot.textContent = '★';
      }
      return dot;
    }));
  }
  function strategy() {
    const r = game.race;
    window.rally3D?.update(track % 3,'race',game.player,game.byte,r.boost);
    $('boost').disabled = !game.clean || game.remaining === 0;
    $('boost').setAttribute('aria-pressed', String(r.boost));
    $('fuel').textContent = r.boost ? 'Boost ON' : 'Boost ×' + game.remaining;
    document.body.classList.toggle('charged',r.boost);
    if (r.hinted) say('Finish from memory for +1!');
    else if (r.errors) say('Fix your word for +1.');
    else if (r.boost) say('First try gets +' + game.power + '! Keep the boost if you miss.');
    else if (data.history[game.current.word]?.repair) say('Comeback word!' + (game.remaining ? ' Boost for +' + game.power + '?' : ' Can you get it in one?'));
    else if (r.turns.length === 4) {
      const need = game.byte + game.track.pace[4] + 1 - game.player;
      say(need >= 4 && need <= 5 && game.remaining ? 'Boost for +5 and nail it to win!' :
        game.remaining ? 'Last word! A boost could get you +5.' : 'Last word! Give it your best shot.');
    } else if (game.star && game.remaining) say('Byte thinks this one’s tricky. Boost for +5?');
    else if (!game.remaining) say('First try gets +3. A fix gets +1.');
    else if (!r.turns.length) say('Boost for +4 now or save it for a ★ word (+5).');
    else if (game.player < game.byte) say('Catch Byte! A first try earns +3, or +4 with a boost.');
    else if (game.player === game.byte) say('Neck and neck! +3 or boost for +4?');
    else say('You’re ahead! +3 or boost for +4?');
  }
  $('boost').onclick = () => {
    if (moving) return;
    if (game.toggle()) effect('boost');
    save();
    strategy();
    input.focus({preventScroll:true});
  };
  function turn(playAudio) {
    mode('race');
    score();
    input.removeAttribute("aria-readonly");
    input.value = game.race.draft;
    input.classList.toggle('has-text',!!input.value);
    $('clear').hidden = !input.value;
    $('clue').textContent = game.current.clue;
    strategy();
    input.focus({preventScroll:true});
    if (game.race.lastGuess && game.race.lastGuess === input.value) showFix();
    if (playAudio) hear();
    else if (!game.race.lastGuess && game.clean && !game.race.boost) say('Tap the speaker to hear your word.');
  }

  function showFix() {
    const {start,end,expected,kind} = spellingFix(input.value.toLowerCase(),game.current.word);
    const joined = expected.length === 1 ? 'letter' : 'letters';
    const precise = (game.race.errors > 1 || game.race.hinted) && expected.length <= 3 && expected.length < game.current.word.length;
    const change = {
      insert:precise ? 'Add “' + expected + '” at the cursor.' : 'Missing ' + joined + '! Type at the cursor.',
      swap:'Type “' + expected + '” over the highlight.',
      remove:'Delete the highlighted part.',
      replace:precise ? 'Change the highlight to “' + expected + '”.' : 'Fix the highlighted part. Keep the rest!'
    };
    const near = input.value.slice(0,start) + expected + input.value.slice(end);
    const onlyOneSpot = near.toLowerCase() === game.current.word;
    const note = game.race.savedBoost && game.race.errors === 1 ? 'Boost saved. ' : '';
    say(note + (!onlyOneSpot || expected.length > 3 ?
      'Check a few letters. Tap Hint for a peek.' : change[kind] || 'Check your word.'));
    input.focus({preventScroll:true});
    input.setSelectionRange(start,end);
  }
  function celebrate() {
    $('burst').replaceChildren(...Array.from({length:42},(_,i) => {
      const piece = document.createElement('i');
      piece.style.setProperty('--x', (Math.random()-.5) * $('scene').clientWidth + 'px');
      piece.style.setProperty('--y', (-70-Math.random()*210)+'px');
      piece.style.setProperty('--color',['#ff4864','#65f1cc','#ffe037','#9864ff'][i%4]);
      return piece;
    }));
    setTimeout(() => $('burst').replaceChildren(),1500);
  }
  function results(fresh) {
    mode('results');
    score();
    const won = game.player > game.byte;
    const solo = game.race.turns.filter(t => t.clean).length;
    $('verdict').textContent = won ? 'You beat Byte!' : game.player === game.byte ? 'Photo finish! A tie!' : 'Byte wins this one!';
    const stats = solo === 5 ? 'Perfect race!' :
      solo + (solo === 1 ? ' first try' : ' first tries') + ' • ' + (5-solo) + ' fixed';
    $('recap').textContent = stats + ' • Best ' + data.best[track] + ' / 19';
    $('roundWords').replaceChildren(...game.race.turns.map(t => {
      const el = document.createElement('span');
      el.textContent = t.word;
      if (!t.clean) el.className = 'fixed';
      return el;
    }));
    if (fresh) {
      effect(won ? 'win' : 'finish');
      if (won) celebrate();
    }
    $('again').focus({preventScroll:true});
  }

  $('play').onsubmit = event => {
    event.preventDefault();
    stopRepeat();
    if (moving || !game.current || dialog.open) return;
    const turnResult = game.submit(input.value);
    if (turnResult === null) { input.focus(); return; }
    save();
    if (!turnResult) {
      strategy();
      effect('fix');
      showFix();
      return;
    }
    moving = true;
    $('clear').hidden = true;
    $('myGain').textContent = '+' + turnResult.points;
    $('botGain').textContent = '+' + game.track.pace[game.race.turns.length-1];
    input.setAttribute('aria-readonly','true');
    stopVoice();
    document.body.classList.remove('charged');
    document.body.classList.add('moving');
    document.body.classList.toggle('turbo', turnResult.points >= 4);
    score();
    window.rally3D?.move(turnResult.points,game.finished);
    effect(turnResult.points >= 4 ? 'boost' : turnResult.clean ? 'clean' : 'recover');
    const cheer = turnResult.comeback ? 'Comeback!' : turnResult.points >= 4 ? 'Turbo!' :
      turnResult.clean ? 'Nailed it!' : 'Great fix!';
    const margin = game.player - game.byte;
    const reaction = margin === 0 ? 'Side by side!' : margin > 0 ? 'You’re in front!' : 'Byte leads by ' + -margin + '.';
    say(cheer + ' +' + turnResult.points + '   ' + reaction);
    setTimeout(() => {
      moving = false;
      document.body.classList.remove('moving','turbo');
      if (returnToGrid) {
        returnToGrid = false;
        chooseTrack();
      } else if (game.finished) results(true);
      else turn(true);
    }, 980);
  };

  function changed() {
    const r = game.race;
    if (!r || moving || !game.current) return;
    if (input.value.length>r.draft.length) window.rally3D?.rev();
    input.classList.toggle('has-text',!!input.value);
    if (r.lastGuess && r.draft === r.lastGuess) say('Check the whole word when you’re ready.');
    if (/[^a-z]/.test(input.value)) {
      const before = input.value.slice(0,input.selectionStart).replace(/[^a-z]/gi,'');
      input.value = input.value.toLowerCase().replace(/[^a-z]/g,'');
      input.setSelectionRange(before.length,before.length);
    }
    r.draft = input.value;
    $('clear').hidden = !input.value;
    save();
  }
  input.oninput = e => {
    if (moving) { input.value = game.race.turns.at(-1).word; return; }
    if (!e.isComposing) changed();
  };
  input.oncompositionend = () => { if (!moving) changed(); };
  $('clear').onclick = () => {
    if (moving || !game.current) return;
    input.value = '';
    changed();
    input.focus({preventScroll:true});
    strategy();
  };
  const keysByCharacter = new Map();
  for (const letters of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM⌫']) {
    const row = document.createElement('div');
    row.className = 'row';
    for (const key of letters) {
      const button = document.createElement('button');
      keysByCharacter.set(key === '⌫' ? 'BACKSPACE' : key,button);
      button.type = 'button';
      button.textContent = key;
      if (key === '⌫') {
        button.className = 'erase';
        button.setAttribute('aria-label','Backspace');
      }
      button.onclick = event => {
        // Pointer presses already typed on contact. Keep keyboard, assistive
        // technology and programmatic activation through the native button.
        if (event.detail && window.PointerEvent) return;
        if (moving || !game.current || dialog.open) return;
        const {selectionStart:a,selectionEnd:b} = input;
        if (key === '⌫') input.setRangeText('',a === b ? Math.max(0,a-1) : a,b,'end');
        else if (input.value.length-(b-a) < input.maxLength) input.setRangeText(key.toLowerCase(),a,b,'end');
        input.focus({preventScroll:true});
        changed();
      };
      row.append(button);
    }
    $('keys').append(row);
  }
  const keyboard = $('keys');
  function hitKey(event) {
    const direct = event.target.closest('button');
    if (direct) return direct;
    // In a gap, find the closest point on a key rectangle. Limit the
    // distance so the empty ends of the shorter rows remain inactive.
    let nearest, distance = 12 * 12;
    for (const button of keysByCharacter.values()) {
      const rect = button.getBoundingClientRect();
      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      const squared = dx * dx + dy * dy;
      if (squared < distance) {
        nearest = button;
        distance = squared;
      }
    }
    return nearest;
  }

  let repeatTimer;
  function stopRepeat() {
    clearTimeout(repeatTimer);
  }
  keyboard.addEventListener('pointerdown', event => {
    if (event.button !== 0 || moving || !game.current || dialog.open) return;
    const button = hitKey(event);
    if (!button) return;
    event.preventDefault();
    stopRepeat();
    button.click();
    button.animate?.([{backgroundColor:'#ffdf56'}, {backgroundColor:'#ffdf56', offset:.6}, {}], 115);
    if (!button.classList.contains('erase')) return;
    button.setPointerCapture(event.pointerId);
    function repeat() {
      if (!button.hasPointerCapture(event.pointerId) || !input.value ||
          moving || !game.current || dialog.open || keyboard.hidden) return;
      button.click();
      repeatTimer = setTimeout(repeat, 80);
    }
    repeatTimer = setTimeout(repeat, 420);
  });
  keyboard.addEventListener('lostpointercapture', event => {
    if (event.target.classList.contains('erase')) stopRepeat();
  });
  window.addEventListener('blur', stopRepeat);
  document.addEventListener('visibilitychange', stopRepeat);
  document.addEventListener('keydown', e => {
    if (e.isComposing || dialog.open || e.altKey || e.metaKey || e.ctrlKey || moving) return;
    if (document.body.dataset.mode === 'grid') {
      if (e.key === 'ArrowRight') grid(track+1);
      if (e.key === 'ArrowLeft') grid(track-1);
      if (e.key === 'Enter' && !e.repeat && e.target === document.body) start();
    } else if (game.current) {
      if (/^[a-z]$/i.test(e.key) || e.key === 'Backspace') {
        const key=keysByCharacter.get(e.key.toUpperCase());
        if (e.target !== input && key) {
          e.preventDefault();
          key.click();
        }
        if(key) {
          key.classList.add('pressed');
          setTimeout(()=>key.classList.remove('pressed'),105);
        }
      }
      if (e.key === 'Enter' && e.shiftKey && e.target===input && input.value && game.clean && game.remaining && !game.race.boost) {
        game.toggle();
      }
      if (e.key === ' ' && e.target === input) {
        e.preventDefault();
        if (!e.repeat) hear(e.shiftKey);
      }
    }
  });
  $('horizon').innerHTML = scenery(track % 3);
  if (!game.current && Rally.tracks[data.grid]) grid(data.grid);
  else if (game.finished) results(false);
  else if (game.current) turn(false);
  else grid(track);
})();
