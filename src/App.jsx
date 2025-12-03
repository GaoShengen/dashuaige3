import { useState } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai'
import './App.css'

// 使用您的 Gemini API 密钥
const API_KEY = 'AIzaSyB2AlgpvhJFkcTLb1O5rdy7hulN4wgy--s'

// 调用 Gemini API 的函数
const callGeminiAPI = async (prompt) => {
  // 使用 Google Generative AI 客户端库
  // 参考文档：https://ai.google.dev/docs/js_quickstart
  const genAI = new GoogleGenerativeAI(API_KEY)
  
  // 获取 GenerativeModel 实例，使用正确的模型名称和 API 版本
  // 参考文档：https://ai.google.dev/docs/models/gemini
  // gemini-pro 模型支持 v1beta API 版本
  const model = genAI.getGenerativeModel({
    model: "gemini-pro",
    // 指定 API 版本
    apiVersion: "v1beta"
  })
  
  // 调用 generateContent 方法
  const result = await model.generateContent(prompt)
  const response = await result.response
  const text = await response.text()
  
  return text
}

function App() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '嗨，我是 Gemini 3 Pro 镜像，有什么可以帮助你的吗？'
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim()) return

    const newMessage = { role: 'user', content: input }
    setMessages([...messages, newMessage])
    setInput('')
    setIsLoading(true)

    try {
      // 使用我们直接定义的函数调用 Gemini API
      const text = await callGeminiAPI(input)
      
      const assistantMessage = { role: 'assistant', content: text }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Gemini API 调用失败:', error)
      
      // 更详细的错误信息处理
      let errorMsg = "抱歉，API 调用失败："
      if (error instanceof Error) {
        errorMsg += error.message
      } else {
        errorMsg += JSON.stringify(error)
      }
      
      const errorMessage = { 
        role: 'assistant', 
        content: errorMsg 
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Gemini 3 Pro 镜像</h1>
      </header>
      <main className="main">
        <div className="sidebar">
          <div className="sidebar-header">
            <h2>菜单</h2>
          </div>
          <nav className="sidebar-nav">
            <a href="#" className="nav-item active">新聊天</a>
            <a href="#" className="nav-item">我的东西</a>
            <a href="#" className="nav-item">设置</a>
          </nav>
        </div>
        <div className="chat-container">
          <div className="chat-header">
            <h2>新聊天</h2>
          </div>
          <div className="messages">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                <div className="message-content">
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message assistant">
                <div className="message-content">
                  <div className="loading">正在思考...</div>
                </div>
              </div>
            )}
          </div>
          <form className="input-form" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Ask Gemini..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="input-field"
              disabled={isLoading}
            />
            <button type="submit" className="send-button" disabled={isLoading}>
              {isLoading ? '发送中...' : '发送'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default App