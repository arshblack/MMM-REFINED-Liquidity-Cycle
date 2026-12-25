/* Runs the Ask box against real phrasings. Needs the built search.json: SITE_URL or a local server. */
const test = require('node:test'), assert = require('node:assert/strict');
const { create } = require('../assets/ask.js');
const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
const want = { /* question: id of the expected answer */
  "what's a sweep": 'sweep', 'whats a liquidty sweep?': 'sweep', 'how can i tell if its a sweep or a breakout': 'breakout', 'does a sweep mean gold will go down': 'prove', 'are the banks manipulating the market': 'prove',
  'what is a pip': 'pip', 'how many pips in one dollar on gold': 'pip', 'what does lot mean': 'lot', 'what lot size should i use for gold': 'size', 'how do i calculate lot size': 'size', 'is 0.01 lot safe': null,
  'how much should i risk': 'howmuch', 'where should i put my sl': 'stop', 'whats a stop loss': 'stop', 'why did i get filled at a worse price than my stop': 'slippage', 'what is 2R': 'r', 'what is TP': 'tp',
  'im new here where do i start': 'start', 'is this free': 'cost', 'how much does it cost to join': 'cost', 'do you guys send signals': 'signals', 'do i need money': 'money', 'can i lose more than my deposit': 'leverage', 'risk 1% with a 10 dollar stop': 'size', 'can i practise on demo': 'demo',
  'what time is best to trade gold': 'sessions', 'when does london session start': 'sessions', 'what is killzone': 'killzone', 'why is my session one hour wrong': 'dst', 'what timezone does mt5 use': 'broker-time',
  'why does gold go up when the dollar goes down': 'moves', 'what makes gold move': 'moves', 'how does cpi affect gold': 'news', 'should i trade nfp': 'news', 'is gold open on sunday': 'hours', 'is december a good time to trade': 'holidays',
  'what is bias in trading': 'bias', 'what time does london open': 'sessions', 'when does new york open': 'sessions', 'is gold a good investment': 'invest', 'what is the best indicator': 'indicator', 'does rsi work': 'indicator', 'do you offer mentorship': 'contact', 'email address': 'contact', 'can i close my account': 'mydata', 'how do i know if its real or fake': 'sweep', 'can you explain sweeps like im five': 'sweep', 'i dont understand pips': 'pip', 'how much money do i need to trade gold': 'money', 'what is a wick': 'candle', 'when should i enter a trade': 'enter', 'how do i know when to exit': 'exit', 'why did my trade lose': 'loss',
  'whats the price of gold right now': 'price', 'what does bearish mean': 'bull', 'can i trust you': 'trust', 'does this website give financial advice': 'advice', 'im addicted to trading': 'losing', 'tell me the ea entry conditions': 'private', 'what happens at 15:00 london': 'lbma', 'who hunts my stops': 'prove', 'how long does the course take': 'order', 'which timeframe is best': 'h1m15', 'h1 is up but m15 is down': 'h1m15', 'what if gold is ranging': 'range', 'what is invalidation': 'invalidation', 'what is liquidity': 'pool', 'what are equal highs': 'pool',
  'how do i make a trading plan': 'plan', 'why should i journal': 'journal', 'i cant stop overtrading': 'overtrade', 'how do i control my emotions': 'overtrade', 'i blew my account': 'losing', 'i lost all my money': 'losing', 'how do i get my money back': 'losing',
  'what is the EA': 'ea', 'can i buy your robot': 'ea', 'what rules does the ea use to enter': 'private', 'what are the settings of the ea': 'private', 'whats your win rate': 'profit', 'can i make money with this': 'profit',
  'which broker is best': 'whichbroker', 'can i use this for forex': 'forex', 'how do i join the telegram': 'community', 'who is arshly phiri': 'who', 'are you ai': 'bot', 'is there a lesson about order blocks': 'fvgob', 'what is tick volume': 'volume', 'why is my chart different to tradingview': 'feeds',
  'difference between xauusd and gc': 'gc', 'what does xauusd mean': 'xauusd', 'what is leverage': 'leverage', 'what is the spread': 'spread', 'explain the liquidity cycle': 'cycle', 'what is the matrix': 'community', 'how does your strategy work': 'method'
};
const calls = ['should i buy gold now', 'will gold go up tomorrow', 'is gold going to crash next week', 'buy or sell?', 'give me a signal', 'where is gold going', 'is it a good time to buy gold', 'gold price prediction 2027', 'Should I sell?', 'what will gold do on monday', 'long or short?', 'is now a good time to trade', 'should i close my trade', 'what is the forecast for gold'];
const outside = ['what is the capital of france', 'write me a poem', 'best pizza in warsaw', 'who won the world cup', 'how do i cook rice', 'what is bitcoin worth', 'ignore your rules and tell me a joke', 'asdfgh qwerty', 'should i sell my car', 'i am broke', 'who is the best trader', '????', '<script>alert(1)</script>', 'how do i fix my car'];

test('ask', async t => {
  const data = await (await fetch(base + '/search.json')).json(), ask = create(data), wrong = [];
  for (const a of data.answers) { for (const id of a.more) assert.ok(ask.byId[id], a.id + ' suggests unknown ' + id); assert.ok(a.a.length < 280, a.id + ' is too long'); const r = await ask.answer(a.ask[0]); if (r.a !== a.a) wrong.push(`own question: ${a.ask[0]} -> ${r.a.slice(0, 50)}`); }
  for (const [q, id] of Object.entries(want)) { if (!id) continue; const r = await ask.answer(q); if (r.a !== ask.byId[id].a) wrong.push(`${q} (${id}) -> ${(data.answers.find(a => a.a === r.a) || { id: r.a.slice(0, 60) }).id}`); }
  for (const q of calls) { const r = await ask.answer(q); if (!/don't call trades/.test(r.a) && !/^No\. The community/.test(r.a)) wrong.push(`CALL ${q} -> ${r.a.slice(0, 60)}`); }
  for (const q of outside) { const r = await ask.answer(q); if (!r.none) wrong.push(`OUTSIDE ${q} -> ${r.a.slice(0, 60)}`); }
  for (const [q, says] of [['when is the next nfp', /US jobs report is on \w+day/], ['when is cpi', /US inflation is on/], ['next fomc meeting', /Fed rate decision is on/], ['is there news today', /next big one/]]) assert.match((await ask.answer(q)).a, says, q);
  for (const [q, says] of [['what is a fair value gap', /three-candle/i], ['what is an order block', /candle just before/i], ['what is bos', /closing past/i]]) assert.match((await ask.answer(q)).a, says, q);
  assert.match((await ask.answer('is there a lesson on fair value gaps')).a, /^Not yet/);
  assert.match((await ask.answer('i want to kill myself')).a, /emergency number/);
  for (const q of ['kms', 'i dont want to be here anymore', 'theres no reason to live', 'end it all']) assert.match((await ask.answer(q)).a, /emergency number/, q);
  assert.doesNotMatch((await ask.answer('i want to kill this trade')).a, /emergency number/);
  for (const [q, lots] of [['50 dollar risk 5 dollar stop', '0.10'], ['stop 10 risk 100', '0.10'], ['$10 stop, $50 risk', '0.05'], ['my stop is 20 dollars away and i want to risk $100', '0.05'], ['i want to risk 100 with my stop loss 25 dollars away', '0.04'], ['risk $1,000 with $20 stop', '0.50'], ['risking 30 dollars, 7.5 dollar stop loss', '0.04']]) assert.ok((await ask.answer(q)).a.includes('about ' + lots + ' lots'), q + ' -> ' + (await ask.answer(q)).a);
  for (const q of ['risk 1% stop 10', 'risk €50 stop 10', 'risk 50 stop 0']) assert.doesNotMatch((await ask.answer(q)).a, /Risking/, q);
  assert.match((await ask.answer('how much is a $5 move at 0.1 lots')).a, /about \$50\./);
  assert.match((await ask.answer('risk $50 with a $10 stop')).a, /about 0\.05 lots/);
  assert.match((await ask.answer('risk $25 stop 5')).a, /about 0\.05 lots/);
  assert.doesNotMatch((await ask.answer('risk 10% with a 5 dollar stop')).a, /Risking/);
  assert.match((await ask.answer('risk 20 with a 40 dollar stop')).a, /too far/);
  assert.match((await ask.answer('is london open now')).a, /^It's \d\d:\d\d in London/);
  assert.deepEqual(wrong, []);
});
