import requests
import json

print("=" * 50)
print("AI Assistant Diagnostic Test")
print("=" * 50)

# Test 1: Backend Health
print("\n1. Testing Backend (FastAPI)...")
try:
    response = requests.get("http://localhost:8000/docs")
    if response.status_code == 200:
        print("   ✅ Backend is running")
    else:
        print(f"   ❌ Backend returned {response.status_code}")
except Exception as e:
    print(f"   ❌ Backend not accessible: {e}")

# Test 2: Ollama Connection
print("\n2. Testing Ollama (AI Model)...")
try:
    response = requests.post(
        "http://localhost:11434/v1/chat/completions",
        headers={"Content-Type": "application/json"},
        json={
            "model": "llama3",
            "messages": [{"role": "user", "content": "Say 'test successful'"}],
            "stream": False
        },
        timeout=10
    )
    if response.status_code == 200:
        print("   ✅ Ollama is responding")
        data = response.json()
        print(f"   Response: {data.get('choices', [{}])[0].get('message', {}).get('content', 'No content')}")
    else:
        print(f"   ❌ Ollama returned {response.status_code}")
        print(f"   Response: {response.text}")
except requests.Timeout:
    print("   ❌ Ollama timeout - model might be loading")
except Exception as e:
    print(f"   ❌ Ollama error: {e}")

# Test 3: Session Creation
print("\n3. Testing Session Creation...")
try:
    # Create a minimal CSV file
    import io
    csv_content = "name,value\ntest,123"
    files = {'file': ('test.csv', io.BytesIO(csv_content.encode()), 'text/csv')}
    
    response = requests.post("http://localhost:8000/analyze", files=files, timeout=5)
    if response.status_code == 200:
        data = response.json()
        session_id = data.get('session_id')
        print(f"   ✅ Session created: {session_id}")
        
        # Test 4: WebSocket readiness (can't test actual WS here, but we can check if session exists)
        print("\n4. Session is ready for WebSocket connection")
        print(f"   WebSocket URL: ws://localhost:8000/chat/{session_id}")
    else:
        print(f"   ❌ Session creation failed: {response.status_code}")
        print(f"   Response: {response.text}")
except Exception as e:
    print(f"   ❌ Session creation error: {e}")

print("\n" + "=" * 50)
print("Diagnosis Complete")
print("=" * 50)
print("\nIf all tests pass ✅, the backend is working correctly.")
print("The issue might be in the frontend WebSocket connection.")
print("\nNext step: Open browser console (F12) and look for WebSocket logs.")
