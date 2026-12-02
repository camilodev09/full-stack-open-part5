import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('<BlogForm /> llama al handler con los datos correctos al enviar', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()

  render(<BlogForm createBlog={createBlog} />)

  const titleInput = screen.getByPlaceholderText(/título/i)
  const authorInput = screen.getByPlaceholderText(/autor/i)
  const urlInput = screen.getByPlaceholderText(/url/i)
  const submitButton = screen.getByRole('button', { name: /create|save/i })

  await user.type(titleInput, 'Control de caja en POS')
  await user.type(authorInput, 'Camilo Bautista')
  await user.type(urlInput, 'https://creazone.pe/caja-pos')
  await user.click(submitButton)

  expect(createBlog).toHaveBeenCalledTimes(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Control de caja en POS',
    author: 'Camilo Bautista',
    url: 'https://creazone.pe/caja-pos'
  })
})