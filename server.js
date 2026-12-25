require('dotenv').config();
const express = require('express');

const app = express();
app.use(require('cors')());
app.use(express.json({limit:'10mb'}));
app.use(express.static('public'));

app.get('/api/health', (req,res) => {
  res.json({status:'ok', message:'Kannada AI Server Ready'});
});

const AVAILABLE_MODELS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
  'allam-2-7b'
];

app.get('/api/models', (req,res) => {
  res.json({models: AVAILABLE_MODELS});
});

// Free Wikipedia Search API
app.get('/api/search', async (req,res) => {
  try {
    const q = String(req.query.q || '').trim();
    const lang = req.query.lang === 'en' ? 'en' : 'kn';

    if (!q) {
      return res.status(400).json({error:'ಹುಡುಕಬೇಕಾದ ವಿಷಯ ನೀಡಿ.'});
    }

    const params = new URLSearchParams({
      action:'query',
      list:'search',
      srsearch:q,
      format:'json',
      utf8:'1',
      srlimit:'5'
    });

    const response = await fetch(
      `https://${lang}.wikipedia.org/w/api.php?${params}`,
      {headers:{'User-Agent':'KannadaAISuperApp/1.0'}}
    );

    if (!response.ok) {
      throw new Error('Wikipedia Search ಸಂಪರ್ಕ ವಿಫಲವಾಗಿದೆ');
    }

    const data = await response.json();
    const results = (data.query?.search || []).map(item => ({
      title:item.title,
      snippet:item.snippet.replace(/<[^>]*>/g,''),
      url:`https://${lang}.wikipedia.org/?curid=${item.pageid}`,
      source:'Wikipedia',
      verified:false
    }));

    res.json({
      query:q,
      results,
      note:'ಇವು ಉಲ್ಲೇಖಗಳಿಗಾಗಿ ಮಾತ್ರ. ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿ.'
    });
  } catch(error) {
    res.status(500).json({error:error.message});
  }
});

app.post('/api/chat/completions', async (req,res) => {
  try {
    const key = process.env.GROQ_API_KEY;

    if (!key) {
      return res.status(500).json({error:'API Key ಸಿಗಲಿಲ್ಲ. .env ಪರಿಶೀಲಿಸಿ.'});
    }

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Bearer ${key}`
        },
        body:JSON.stringify({
          model: AVAILABLE_MODELS.includes(req.body.model)
            ? req.body.model
            : 'openai/gpt-oss-120b',
          messages:req.body.messages || [],
          temperature: Math.max(0, Math.min(2, Number(req.body.temperature ?? 0.7)))
        })
      }
    );

    const data = await response.json();
    res.status(response.status).json(data);

  } catch(error) {
    res.status(500).json({error:error.message});
  }
});

const PORT = 3022;
app.listen(PORT,'0.0.0.0',()=>{
  console.log('Kannada AI running on port '+PORT);
});
