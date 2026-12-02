import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

test('muestra título y autor por defecto, pero oculta url y likes', () => {
  const blog = {
    title: 'Arquitectura limpia en sistemas POS',
    author: 'Camilo Bautista',
    url: 'https://creazone.pe/pos-arquitectura',
    likes: 12,
    user: { name: 'Admin' }
  }

  render(<Blog blog={blog} onLike={() => {}} />)

  expect(screen.getByText(/Arquitectura limpia en sistemas POS/)).toBeInTheDocument()
  expect(screen.getByText(/Camilo Bautista/)).toBeInTheDocument()
  expect(screen.queryByText(/https:\/\/creazone\.pe\/pos-arquitectura/)).toBeNull()
  expect(screen.queryByText(/likes 12/i)).toBeNull()
})

test('muestra url y likes al hacer clic en el botón view', async () => {
  const blog = {
    title: 'Arquitectura limpia en sistemas POS',
    author: 'Camilo Bautista',
    url: 'https://creazone.pe/pos-arquitectura',
    likes: 12,
    user: { name: 'Admin' }
  }

  render(<Blog blog={blog} onLike={() => {}} />)

  const user = userEvent.setup()
  const button = screen.getByRole('button', { name: /view/i })
  await user.click(button)

  expect(screen.getByText(/https:\/\/creazone\.pe\/pos-arquitectura/)).toBeVisible()
  expect(screen.getByText(/likes 12/i)).toBeVisible()
})

test('llama a onLike dos veces si se hace clic dos veces en like', async () => {
  const blog = {
    title: 'Arquitectura limpia en sistemas POS',
    author: 'Camilo Bautista',
    url: 'https://creazone.pe/pos-arquitectura',
    likes: 12,
    user: { name: 'Admin' }
  }

  const mockHandler = vi.fn()
  render(<Blog blog={blog} onLike={mockHandler} />)

  const user = userEvent.setup()

  // 1. Abrir detalles para mostrar el botón "like"
  await user.click(screen.getByRole('button', { name: /view/i }))

  // 2. Hacer clic dos veces en "like"
  const likeButton = screen.getByRole('button', { name: /like/i })
  await user.click(likeButton)
  await user.click(likeButton)

  // 3. Verificar que la función espía fue llamada 2 veces
  expect(mockHandler).toHaveBeenCalledTimes(2)
})