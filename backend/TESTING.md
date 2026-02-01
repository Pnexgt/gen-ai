# Testing the Validation Layer

The backend now has a smarter validation layer! Here's how it works:

## How to Test

### Start the Backend
```bash
cd agent-ai/backend
python -m uvicorn app.main:app --reload
```

Server at: `http://localhost:8000`

---

## Test Scenarios

### ✅ Scenario 1: Valid Question (Deterministic Answer)

**Question:** "What should I fix first?"

**Expected Flow:**
1. Validator checks: Does dataset have issues? ✅ YES
2. Route to: `priority.handle()`
3. Answer from metrics (no AI call!)

**Example Answer:**
> Your dataset has **50 duplicate rows** (5.0%). This is the highest-impact issue. Removing duplicates will improve your health score from 92 to 96.

---

### ❌ Scenario 2: Invalid Question (AI Clarification)

**Question:** "Fix the duplicates"

**If dataset has NO duplicates:**
1. Validator checks: Are there duplicates? ❌ NO
2. Generate clarification using AI
3. Suggest alternatives

**Example Answer:**
> I don't see any duplicate rows in your dataset - it's already clean! However, I did find 100 outliers in the BloodPressure column. Would you like to address those instead?

---

### ✅ Scenario 3: Valid Complex Question (Uses AI)

**Question:** "Why do I have missing values?"

1. Validator checks: Does dataset have missing values? ✅ YES
2. Route to: `general.handle()` (complex question)
3. AI generates explanation using metrics

**Example Answer:**
> Your Pregnancies column has 100 missing values (10%). This could be due to: 1) Data collection issues, 2) Optional fields in the survey, or 3) Incomplete records. I recommend either imputing with median or removing rows if <20% total.

---

## Architecture Benefits

**Before (Simple Routing):**
```
User: "Fix duplicates"
→ Intent: FIX
→ Handler tries to answer
→ Response: "I'll remove 0 duplicates" (confusing!)
```

**After (With Validation):**
```
User: "Fix duplicates"
→ Intent: FIX
→ Validator: NO duplicates in metrics
→ AI Clarification: "Your data has no duplicates..."
→ Better UX!
```

---

## What Gets Validated

### Metrics Checked:
- ✅ Rows / Columns
- ✅ Duplicates
- ✅ Missing values
- ✅ Outliers
- ✅ Health score
- ✅ Statistics (mean, median, etc.)
- ✅ Severity categories

### Intent-Specific Validation:
- `PRIORITY` → Needs issues to prioritize
- `FIX` → Needs specific issue type
- `SEVERITY` → Needs severity data
- `QUESTION/GENERAL` → Needs basic metrics

---

## Testing Checklist

Test with a CSV that has:
- [x] Some duplicates
- [x] Some missing values
- [x] Some outliers

Then ask:
1. ✅ "What should I fix first?" (should work)
2. ✅ "How many rows?" (should work)
3. ❌ "Fix the missing values in XYZ" (should clarify if XYZ doesn't exist)
4. ❌ "Remove outliers" (should clarify if no outliers)

---

## Response Types

### Type 1: Deterministic (from metrics)
- No AI call
- Fast
- Consistent
- Cheap

### Type 2: Clarification (AI-generated)
- 1 AI call
- Helpful
- Suggests alternatives

### Type 3: Complex Explanation (AI-generated)
- 1 AI call
- Uses metrics as context
- Detailed answer

**Most questions → Type 1 (deterministic)!**

This means faster, cheaper, more reliable answers! 🚀
