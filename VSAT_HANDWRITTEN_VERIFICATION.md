# VSAT Handwritten Verification + Vision AI Integration

Complete end-to-end implementation of VSAT (Vedam Science and Technology Aptitude Test) interview with handwritten work verification using vision AI.

## Overview

This system implements a 20-question VSAT interview structure with automatic handwritten verification for Mathematics and Aptitude questions using:

- **qwen3:8b**: Main conversation model for question generation and evaluation
- **qwen2.5vl:3b**: Vision model for analyzing handwritten work

### Features

✅ Complete VSAT interview flow (20 questions across 10 categories)
✅ Automatic camera verification for Math/Aptitude questions
✅ Ollama local model support (no external API costs)
✅ Speech-to-text and text-to-speech interview experience
✅ Scoring system: Answer (0-2) + Image verification (0-1) = Total (0-3)
✅ Persistent interview history and reporting
✅ Graceful fallback when models unavailable

## Prerequisites

### System Requirements

- Node.js 18+
- npm or yarn
- Ollama installed locally
- Webcam for image capture
- Modern browser (Chrome, Firefox, Edge)

### Ollama Setup

1. Install Ollama from https://ollama.ai
2. Start Ollama server:
   ```bash
   ollama serve
   ```

3. Pull required models (in separate terminal):
   ```bash
   ollama pull qwen3:8b        # Main LLM for questions/evaluation
   ollama pull qwen2.5vl:3b    # Vision model for handwritten verification
   ```

4. Verify models are installed:
   ```bash
   ollama list
   ```

   Output should show:
   ```
   NAME              ID              SIZE    MODIFIED
   qwen3:8b          ...             8.0GB   ...
   qwen2.5vl:3b      ...             3.0GB   ...
   ```

## Environment Setup

### 1. Configure `.env.local`

```env
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=qwen3:8b
OLLAMA_VISION_MODEL=qwen2.5vl:3b

# LLM Settings
AI_TEMPERATURE=0.35
AI_MAX_NEW_TOKENS=180

# Optional: Other LLM providers (fallback)
# GROQ_API_KEY=your_groq_key
# HF_API_TOKEN=your_huggingface_token
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Verify Model Health

On application startup, the system automatically:
- Detects if Ollama is running
- Checks if required models exist
- Falls back gracefully if unavailable
- Logs status to console

## VSAT Interview Structure

### Questions by Category (10 categories × 2 questions per difficulty = 20 total)

```
1. Introduction      → Background, interests, why tech
2. Motivation        → What excites you about CS
3. Mathematics       → Class 12 math problems [REQUIRES HANDWRITING]
4. Aptitude          → Logic, counting, probability [REQUIRES HANDWRITING]
5. Logical Reasoning → Deductive reasoning, puzzles
6. CS Fundamentals   → RAM, storage, CPU, networks
7. Why VIT           → Program fit, differentiation
8. Career Goals      → 5/10-year vision, aspirations
9. Personality       → Teamwork, growth, resilience
10. Closing          → Final thoughts, questions for us
```

### Difficulty Levels

- **Easy**: NCERT Class 11-12 basics, direct formula application
- **Medium**: Standard Class 12 board / JEE Mains level
- **Hard**: Challenging Class 12 / JEE Mains-Advanced style, proofs

### Handwritten Verification Trigger

Questions requiring handwriting detection:
- Keywords: "solve", "show", "rough", "work", "diagram", "draw", "derive", "prove", "calculate", "equation", "formula", "step"

When detected:
1. AI asks initial question
2. Candidate answers verbally
3. AI generates follow-up question
4. Candidate answers follow-up
5. **AI requests rough work**: "Please show your rough work to the camera for verification."
6. Camera panel auto-opens
7. Candidate captures/uploads image
8. Vision model evaluates
9. Result stored and interview continues

## Scoring System

### Standard Questions (HR, Logic, CS, etc.)
```
Score = Evaluation Engine Output (0-100)
```

### Mathematics & Aptitude Questions (with verification)
```
Answer Score        = 0-2 (based on verbal response)
Image Score         = 0-1 (based on handwritten verification)
Total Score         = 0-3 (stored in interview history)
Verification Status = "verified" or "needs more reasoning"
```

### Scoring Rubric (from Vision Model)

**Answer Score (0-2):**
- 2: Correct solution visible
- 1: Partial/method visible but incomplete
- 0: No solution or incorrect

**Reasoning Score (0-1):**
- 1: Clear step-by-step reasoning shown
- 0: Unclear or missing reasoning steps

**Total: 0-3**

## Using the System

### Starting an Interview

1. Navigate to `/interview/vsat`
2. Select difficulty (Easy, Medium, Hard)
3. Select model provider (Auto, Ollama, Grok, Groq, HuggingFace)
4. Click "Start Interview"
5. System displays opening question

### During Interview

1. **Listening**: Press Shift+Space to start recording your answer
2. **Speaking**: AI will interrupt when done listening
3. **Done Speaking**: Press Enter or click "Done speaking"
4. **For Math/Aptitude**: After follow-up, camera panel auto-opens
5. **Camera Verification**: 
   - Capture image with webcam OR upload manually
   - Click "Run vision verification"
   - Wait for handwritten work evaluation
   - Continue interview

### Keyboard Shortcuts

- `Shift+Space`: Toggle recording on/off
- `Enter`: Mark answer as complete
- `Esc`: Stop recording and end interview

## API Endpoints

### Vision Verification

**POST `/api/vision`**

Evaluates handwritten or whiteboard work using Ollama vision model.

**Request:**
```json
{
  "imageDataUrl": "data:image/png;base64,...",
  "questionText": "Solve: x² + 3x + 2 = 0",
  "answerText": "x = -1 or x = -2",
  "followUpText": "Show your working",
  "mode": "handwritten",
  "interviewType": "vsat",
  "useOllama": true
}
```

**Response:**
```json
{
  "verification": {
    "id": "uuid",
    "answerScore": 2,
    "reasoningScore": 1,
    "totalScore": 3,
    "confidence": 100,
    "verified": true,
    "feedback": "Clear step-by-step solution with correct factoring.",
    "observedItems": ["step-by-step reasoning", "formula", "final answer"],
    "missingItems": [],
    "createdAt": 1718000000000
  }
}
```

### Interview Generation

**POST `/api/interview`**

Generates AI responses using configured LLM provider.

**Request:**
```json
{
  "type": "vsat",
  "message": "x equals negative one or negative two",
  "history": [
    "interviewer: Solve x² + 3x + 2 = 0",
    "candidate: x equals negative one or negative two"
  ],
  "difficulty": "medium",
  "provider": "auto"
}
```

**Response:**
```json
{
  "reply": "Good factorization! Let's verify: (x+1)(x+2) = x² + 3x + 2. Can you show your rough work for verification?",
  "meta": {
    "mode": "ollama",
    "model": "qwen3:8b",
    "stage": "deep-dive"
  }
}
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── interview/route.ts          # Question generation endpoint
│   │   └── vision/route.ts             # Vision verification endpoint
│   ├── interview/
│   │   └── [type]/page.tsx             # Interview UI (updated for camera)
│   └── dashboard/page.tsx              # History and reporting
├── components/
│   ├── camera-verification-panel.tsx   # NEW: Reusable camera component
│   ├── evidence-verification-panel.tsx # Existing verification panel
│   └── ...
├── lib/
│   ├── ollama-models.ts                # NEW: Model health checks
│   ├── vsat-questions.ts               # NEW: 20-question VSAT bank
│   ├── visionEvaluator.ts              # NEW: Vision evaluation logic
│   └── ...
├── services/
│   ├── evaluation-engine.ts            # Updated for VSAT scoring
│   ├── llm-service.ts                  # Question generation service
│   └── ...
├── store/
│   ├── interview-store.ts              # Updated with camera state
│   └── interview-history-store.ts      # Session storage
└── types/
    └── interview.ts                    # TypeScript definitions
```

## Troubleshooting

### Models Not Found

**Error**: `Model qwen3:8b not found`

**Solution**:
```bash
ollama pull qwen3:8b
ollama pull qwen2.5vl:3b
ollama list  # Verify installation
```

### Camera Permission Denied

**Error**: "Camera access denied"

**Solution**:
1. Check browser permissions for localhost
2. Use HTTPS (if not localhost)
3. Allow camera access in browser settings
4. Use image upload as fallback

### Ollama Connection Failed

**Error**: `Failed to connect to Ollama at http://localhost:11434`

**Solution**:
```bash
# Ensure Ollama is running
ollama serve

# Check connection
curl http://localhost:11434/api/tags

# If using remote Ollama, update .env.local
OLLAMA_BASE_URL=http://your-ollama-server:11434
```

### Vision Model Response Invalid

**Error**: `Vision evaluation failed`

**Solution**:
1. Ensure qwen2.5vl:3b is installed: `ollama pull qwen2.5vl:3b`
2. Check image format (PNG, JPEG supported)
3. Ensure image is not empty
4. Check available disk space for model loading
5. Monitor Ollama logs: `ollama serve` (check output)

### Out of Memory

**Error**: Model loading fails

**Solution**:
- Reduce background processes
- Use smaller models (if available)
- Increase system RAM/VRAM
- Restart Ollama service

## Performance Tips

### Reduce Latency

1. **Local Ollama**: Deploy Ollama on same machine for fastest response
2. **GPU Acceleration**: Use CUDA or Metal for faster inference
3. **Model Quantization**: Use quantized versions (e.g., qwen3:4b instead of 8b)

### Optimize Image Processing

1. Keep images under 2MB
2. Use JPEG for faster transmission
3. Ensure good lighting for handwritten work

### Monitor Resources

```bash
# Watch Ollama resource usage
watch nvidia-smi  # For GPU
top                # For CPU/Memory
```

## Integration Examples

### Custom Question Bank

To add custom questions, edit `src/lib/vsat-questions.ts`:

```typescript
{
  id: "custom-math-1",
  category: "mathematics",
  question: "Your custom question here",
  requiresHandwriting: true,
  followUpProbe: "Follow-up question",
  difficulty: "medium",
  expectedKeywords: ["keyword1", "keyword2"],
}
```

### Custom Scoring

Modify `src/services/evaluation-engine.ts`:

```typescript
export function calculateCustomScore(answer, image) {
  // Your custom scoring logic
  return { answerScore, imageScore, totalScore };
}
```

## Deployment

### Docker (Recommended)

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

### Environment for Production

```env
OLLAMA_BASE_URL=http://ollama-service:11434
AI_TEMPERATURE=0.25
AI_MAX_NEW_TOKENS=150
NODE_ENV=production
```

## Monitoring & Logs

### Interview Session Logs

All sessions stored in browser localStorage:
- Interview history (30 sessions max)
- Transcript entries with timestamps
- Verification results
- Score calculations

### Server Logs

Monitor API responses:
```bash
# Check Ollama logs
tail -f ~/.ollama/logs/server.log

# Check Node.js logs (if deployed)
tail -f logs/app.log
```

## Support & Feedback

For issues, feature requests, or improvements:
1. Check troubleshooting section above
2. Verify model installation and Ollama status
3. Check browser console for client-side errors
4. Monitor Ollama logs for server-side issues

---

**Last Updated**: June 2026
**Version**: 1.0.0
**Status**: Production Ready ✅
