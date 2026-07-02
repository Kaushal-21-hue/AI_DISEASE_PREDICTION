# TODO_CHATBOT — Healthcare AI Assistant (Rule-based)

## Step 1 — Backend MongoDB models
- [x] Create `Backend/models/Chat.js`
- [x] Create `Backend/models/Message.js`



## Step 2 — Backend AI service layer (rule-based)
- [x] Create `Backend/services/chatbotService.js`


- [x] Build personalized context from latest user Predictions

  - [x] Compute risk interpretation (Low/Medium/High) + confidence explanation
  - [ ] Implement intent detection for FAQ-like queries and follow-ups
  - [ ] Add sentiment/urgency heuristics
  - [ ] Always include safety disclaimer when needed

## Step 3 — Backend controller + routes
- [x] Create `Backend/controllers/chatController.js`

  - [ ] `POST /api/chat/message`
  - [ ] `GET /api/chat/history`
  - [ ] `DELETE /api/chat/clear`
- [x] Create `Backend/routes/chatRouter.js`


## Step 4 — Backend wiring
- [x] Mount chat router in `Backend/server.js`



## Step 5 — Frontend API client
- [x] Create `Frontend/src/services/chatService.js`




## Step 6 — Frontend Chat UI
- [x] Create `Frontend/src/components/HealthAssistantChatbot.jsx`
  - [ ] Floating icon + toggle
  - [ ] Chat bubbles + typing animation
  - [ ] Quick question chips
  - [ ] Voice input (best-effort Web Speech API)
  - [ ] Dark mode styling support
  - [ ] Load/save chat history and send messages

## Step 7 — Dashboard integration
- [x] Update `Frontend/src/pages/Dashboard.jsx` with “Ask Health Assistant” section and quick questions



## Step 8 — App integration + styling
- [x] Decide where chatbot component mounts (Dashboard/global)
- [x] Add CSS for chatbot component


## Step 9 — Testing & verification
- [ ] Login → Dashboard → open assistant → ask “Why is my diabetes risk high?”
- [ ] Verify assistant pulls latest prediction from DB
- [ ] Test endpoints: history + clear
- [ ] Ensure disclaimer appears for diagnosis-like / urgent queries



