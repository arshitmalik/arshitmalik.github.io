/* Everything the guide says about the settings, in one place. e = an example value for the test field */
export const SETTINGS = [
  { h: 'The question', p: 'Only one of these is needed: <b>prompt</b>, <b>messages</b> or <b>image</b>. Everything else on this page is optional.', r: [
    ['prompt', 'text', 'The question or the task.', 'Explain gravity to a child in two sentences.'],
    ['system', 'text', 'How the AI must behave: its role, tone & rules.', 'You are a strict but kind teacher.'],
    ['context', 'text', 'Background text that belongs to the question, for example a document or a note.', 'Notes of today: milk is finished, the car goes to the workshop on Friday.'],
    ['image', 'text or list', 'A photo as Base64 text (JPEG or PNG), or its web address. Up to 4 photos as a list. In Shortcuts: <b>Resize Image</b> (1280), <b>Convert Image</b> (JPEG), <b>Base64 Encode</b>.', null],
    ['page', 'text or list', 'Up to 3 web addresses that the AI must read first.', 'https://en.wikipedia.org/wiki/Monsoon'],
    ['search', 'yes, auto or text', '<b>Yes</b>: the AI reads fresh web pages first & names its sources. <b>auto</b>: only when the question needs it. A text: these exact search words.', true]] },
  { h: 'A chat over several calls', r: [
    ['memory', 'text', 'A name for the chat. Every call with the same name continues it. The shortcut keeps the last 40 messages (at most 24,000 letters) of 8 such chats on your device.', 'my chat'],
    ['forget', 'yes or no', 'Starts the chat of this name afresh.', true],
    ['messages', 'list or text', 'Instead of <b>memory</b>, you can carry the chat yourself: give back <b>chat</b> or <b>messages</b> from the last result. A list in the OpenAI form (role & content) works too.', null]] },
  { h: 'Which model answers', r: [
    ['model', 'text or list', '<b>auto</b> chooses by the kind of question. Other words: <b>fast</b>, <b>best</b>, <b>think</b>, <b>long</b>, <b>photo</b>. Or the name of a model or service, such as Gemma 4 or Kilo. A list is your own order. When the wished model is busy, another one answers.', 'best'],
    ['only', 'yes or no', 'Yes: no other model may answer. You then get an error when it is busy.', true],
    ['skip', 'text or list', 'Models or services that must not be used.', 'JarvisClaw'],
    ['private', 'yes or no', 'Yes: only services that say they do not store chats. Then there are no pictures & no decision model, & nothing is searched by itself: for a search, write your own words under <b>search</b>. Only few services say so, so an answer can take longer.', true],
    ['team', 'yes or no', 'Three models answer, & one best answer is made from the three. With <b>choices</b> they vote.', true],
    ['tries', 'number, 1 to 20', 'How many models may be asked one after the other.', 6],
    ['hedge', 'number of seconds', 'After this much silence the next model starts too, & the first answer wins. Normally 5.', 3],
    ['service', 'text', 'Your own account at groq, openrouter, gemini, mistral, cohere, siliconflow, pollinations, arliai, llm7, cerebras, openai, nvidia, deepseek, xai or together. Give <b>key</b> & <b>model</b> with it. When it fails, the free ones answer.', null],
    ['key', 'text', 'The key of that account. It goes only to that service.', null],
    ['base', 'text', 'The https address of any other service that understands the OpenAI form.', null]] },
  { h: 'How it writes', p: 'A service that does not know a setting gets the request again without it. The result names it under <b>dropped</b>.', r: [
    ['temperature', 'number, 0 to 2', 'Low is strict & repeatable, high is free & surprising. Normally 0.6.', 0.9],
    ['max_tokens', 'number', 'The longest answer. 100 tokens are about 75 English words. Normally 4000.', 300],
    ['think', 'yes, no, low, medium, high', 'Yes: the model thinks before it answers. Slower, but better at maths & logic.', true],
    ['language', 'text', 'The language of the answer.', 'Hindi'],
    ['format', 'plain or markdown', '<b>plain</b> has no signs such as ** or #, so it can be shown or spoken directly. That is normal. <b>markdown</b> keeps them.', 'markdown'],
    ['top_p', 'number, 0 to 1', 'Only the most likely words, up to this share.', 0.9],
    ['top_k', 'number', 'Only this many most likely words.', 40],
    ['min_p', 'number, 0 to 1', 'Leaves out words that are much less likely than the best one.', 0.05],
    ['presence_penalty', 'number, -2 to 2', 'Higher: more new subjects.', 0.4],
    ['frequency_penalty', 'number, -2 to 2', 'Higher: fewer repeated words.', 0.4],
    ['repetition_penalty', 'number, 0 to 3', 'The same idea in another form. 1 changes nothing.', 1.1],
    ['seed', 'number', 'The same number with the same request gives a similar answer again.', 7],
    ['stop', 'text or list', 'The answer ends before one of these words. Up to 4.', ['END']],
    ['timeout', 'number of seconds, 3 to 170', 'No answer until then: you get an error instead of a long wait. Normally 75, & 150 for pictures.', 30],
    ['raw', 'yes or no', 'Yes: nothing is added to your system text, not even the date.', true],
    ['extra', 'Dictionary', 'Any other field that a service knows. It is passed on unchanged.', null]] },
  { h: 'The form of the answer', r: [
    ['json', 'yes or Dictionary', 'The answer is data, not prose. A Dictionary shows the form: names on the left, what belongs there on the right. A JSON schema works too. A wrong form is sent back & asked again.', { name: 'text', age: 'number' }],
    ['choices', 'list', 'The answer is exactly one of these. Good for an <b>If</b> or a <b>Choose from Menu</b>.', ['yes', 'no', 'not sure']],
    ['decide', 'yes or text', 'A decision model weighs your <b>choices</b> & gives every one a <b>probability</b>. It writes no text, so it needs about one second. Without <b>choices</b> it decides between yes & no.', true],
    ['items', 'list', 'Up to 40 things, such as mails or file names. Each one gets one of the <b>choices</b>. The result has a ready list for every choice under <b>groups</b>.', ['Electricity bill', 'Photo of the dog', 'Train ticket']],
    ['scale', 'list of 2 texts', 'Gives a mark from 0 to 10 under <b>score</b>. The first text says what 0 means, the second one what 10 means.', ['very rude', 'very polite']],
    ['tools', 'Dictionary or list', 'Actions that your shortcut can do: the name on the left, what it does & needs on the right. The AI answers with <b>tool</b> & <b>arguments</b> when it wants one.', { set_timer: 'Starts a timer. Arguments: minutes' }],
    ['tool_result', 'text', 'What came out of the action. Send it with the same <b>memory</b> & <b>tools</b>, & the AI goes on.', null],
    ['tool_choice', 'required or none', '<b>required</b>: it must use a tool now. <b>none</b>: it must not.', 'required'],
    ['n', 'number, 1 to 5', 'Several different answers to the same question, under <b>answers</b>.', 3],
    ['output', 'dictionary, text or data', '<b>dictionary</b>: everything. <b>text</b>: only the answer. <b>data</b>: only the Dictionary that you described under <b>json</b>.', 'dictionary']] },
  { h: 'Other tasks', r: [
    ['task', 'chat, decide, picture, models, forget', '<b>decide</b> does the same as the setting with that name. <b>picture</b> makes a picture from <b>prompt</b> & gives its address under <b>url</b>. The free service makes one every 45 seconds. <b>models</b> lists all free models of today. <b>forget</b> deletes all remembered chats.', 'models'],
    ['shape', 'square, portrait, tall, landscape, wide', 'The shape of the picture.', 'wide']] }
];
export const RESULT = [
  ['status', 'ok or error. Check this first.'], ['text', 'The answer as plain text.'], ['markdown', 'The same answer with headings, bold words & tables.'], ['data', 'With <b>json</b>: the finished Dictionary or list.'], ['choice & choice_number', 'With <b>choices</b>: the chosen one & its place in your list. With <b>team</b> also <b>votes</b>.'], ['probability & probabilities', 'With <b>decide</b>: how sure the model is, in percent, for the chosen answer & for all of them.'], ['score', 'With <b>scale</b>: the mark from 0 to 10.'], ['groups & count', 'With <b>items</b>: the things of every choice as a list, & how many there are.'], ['tool & arguments', 'With <b>tools</b>: the action that the AI wants now. No value means: it is done.'], ['answers', 'With <b>n</b>: the list of answers. With <b>items</b>: a list with item, choice, choice_number & probability.'],
  ['model, model_id, service, real_model', 'Who answered.'], ['chat & messages', 'The chat until now, as a text & as a list. Give one of them back under <b>messages</b> to go on.'], ['sources', 'With <b>search</b> or <b>page</b>: a list with number, title, url, site & date.'], ['thinking', 'What the model wrote while it was thinking.'], ['finish', 'stop (complete), length (cut at max_tokens), cut (broke off) or tool.'], ['usage', 'Tokens of the question & the answer, if the service tells them.'], ['seconds', 'How long it took.'], ['tried, dropped & notes', 'Which models did not answer & why, which settings were refused, & anything else you must know.'], ['url, width, height & seed', 'With <b>picture</b>. Use <b>Get Contents of URL</b> to load it.'], ['models & count', 'With <b>models</b>: name, maker, service, photos, thinks, stores_chats & more.']
];
export const ERRORS = [
  ['busy', 'All free services are busy or have reached their limit. Wait a minute. Every service has its own small limit per minute or day.'], ['offline', 'No service can be reached. Check the internet connection.'], ['timeout', 'No answer in time. Give a larger <b>timeout</b>.'], ['empty', 'There is no question in the request.'], ['json', 'The request is not correct JSON, or no model gave data in the form that you described.'], ['choice', 'No model chose one of your answers. Write the question more clearly.'], ['tool', 'A tool was required, but no model used one.'], ['photo', 'The photo is not readable. HEIC photos must first become JPEG with <b>Convert Image</b>.'], ['model', 'No model or service fits, for example <b>private</b> together with a picture order, or with <b>search</b>: yes.'], ['fault', 'The hidden page did not work. Run the shortcut by itself & choose <b>Test this device</b>.']
];
export const PRESETS = [
  ['Question', { prompt: 'Why do we see lightning before we hear thunder?', language: 'English', max_tokens: 400 }],
  ['Data', { prompt: 'Asha Verma, 98100 12345, wants 3 cakes on Friday. She lives in Pune.', json: { name: 'text', phone: 'text', city: 'text', cakes: 'number', day: 'text' } }],
  ['Choices', { prompt: 'The parcel came late & the box was broken.', system: 'Judge the mood of this customer.', choices: ['happy', 'neutral', 'angry'], team: true }],
  ['Decision', { prompt: 'Is this message a scam?', context: 'Dear customer, your electricity will be cut tonight. Call this number at once & pay.', decide: true }],
  ['Sorting', { prompt: 'Which folder fits this file?', items: ['Electricity bill', 'Photo of the dog', 'Train ticket to Goa'], choices: ['Bills', 'Pets', 'Travel'] }],
  ['Tools', { prompt: 'Remind me to buy milk at 6 in the evening.', tools: { create_reminder: 'Creates a reminder. Arguments: text, time (HH:MM)', get_battery_level: 'Tells how full the battery is. No arguments' } }],
  ['Memory', { prompt: 'My name is Meera. What is my name?', memory: 'my chat' }],
  ['Web search', { prompt: 'What is the newest iOS version?', search: true }],
  ['Thinking', { prompt: 'A bat & a ball cost Rs 110 together. The bat costs Rs 100 more than the ball. What does the ball cost?', think: true }],
  ['Picture', { task: 'picture', prompt: 'A red kite over India Gate at sunrise, watercolour', shape: 'wide' }],
  ['Models', { task: 'models' }]
];
