  import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import LoginForm from './components/LoginForm'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'
import Togglable from './components/Togglable'

const STORAGE_KEY = 'loggedBlogappUser'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const timeoutRef = useRef(null)

  const notify = (message, type = 'success') => {
    setNotification({ message, type })

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setNotification(null)
      timeoutRef.current = null
    }, 5000)
  }

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem(STORAGE_KEY)
    if (loggedUserJSON) {
      const savedUser = JSON.parse(loggedUserJSON)
      setUser(savedUser)
      blogService.setToken(savedUser.token)
    }
  }, [])

  const handleLogin = async (credentials) => {
    try {
      const loggedUser = await loginService.login(credentials)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser))
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      setNotification(null)
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    blogService.setToken(null)
    setUser(null)
    setNotification(null)
  }
  
  const blogFormRef = useRef(null)

  const handleCreateBlog = async (newBlogObject) => {
    try {
      const createdBlog = await blogService.create(newBlogObject)
      setBlogs(blogs.concat(createdBlog))
      blogFormRef.current.toggleVisibility()
      notify(`a new blog ${createdBlog.title} by ${createdBlog.author} added`, 'success')
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'failed to create blog'
      notify(errorMessage, 'error')
    }
  }

const handleLikeBlog = async (blog) => {
  const userId =
    typeof blog.user === 'object' && blog.user !== null
      ? blog.user._id || blog.user.id
      : blog.user

  const updatedBlogPayload = {
    user: userId,
    likes: blog.likes + 1,
    author: blog.author,
    title: blog.title,
    url: blog.url
  }
  
  try {
    const returnedBlog = await blogService.update(blog.id, updatedBlogPayload)
    const blogToStore =
      typeof returnedBlog.user === 'object' && returnedBlog.user !== null
        ? returnedBlog
        : { ...returnedBlog, user: blog.user }

    setBlogs(blogs.map((item) => (item.id === blog.id ? blogToStore : item)))
  } catch (error) {
    const errorMessage = error.response?.data?.error || 'failed to update likes'
    notify(errorMessage, 'error')
  }
}

const handleDeleteBlog = async (blog) => {
  const confirmed = window.confirm(`Remove blog ${blog.title} by ${blog.author}`)
  if (!confirmed) {
    return
  }

  try {
    await blogService.remove(blog.id)
    setBlogs(blogs.filter((item) => item.id !== blog.id))
    notify(`removed blog ${blog.title} by ${blog.author}`, 'success')
  } catch (error) {
    const errorMessage = error.response?.data?.error || 'failed to remove blog'
    notify(errorMessage, 'error')
  }
}



  if (user === null) {
    return (
      <div>
        <Notification notification={notification} />
        <LoginForm handleLogin={handleLogin} />
      </div>
    )
  }

const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <div>
      <h2>blogs</h2>
      <Notification notification={notification} />
      <p>
        {user.name} logged in{' '}
        <button type="button" onClick={handleLogout}>
          logout
        </button>
      </p>

      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
          <BlogForm createBlog={handleCreateBlog} />
      </Togglable> 

   {sortedBlogs.map((blog) => (
        <Blog
          key={blog.id}
          blog={blog}
          user={user}
          onLike={handleLikeBlog}
          onDelete={handleDeleteBlog}
        />
      ))}
    </div>
  )
}

export default App