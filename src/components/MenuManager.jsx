import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  addMenuItem,
  deleteMenuItem,
  setDailySpecial,
  setItemAvailable,
  subscribeToMenu,
} from '../services/vendors.js'

const EMPTY = {
  name: '',
  description: '',
  price: '',
  category: '',
  photoUrl: '',
}

function toDateTimeLocal(timestamp) {
  const date =
    timestamp && typeof timestamp.toDate === 'function'
      ? timestamp.toDate()
      : new Date()

  if (!timestamp || typeof timestamp.toDate !== 'function') {
    date.setHours(22, 0, 0, 0)
    if (date.getTime() <= Date.now()) {
      date.setDate(date.getDate() + 1)
    }
  }

  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], [])
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const [specialItemId, setSpecialItemId] = useState('')
  const [specialEndsAt, setSpecialEndsAt] = useState('')
  const [specialMessage, setSpecialMessage] = useState('')

  const currentSpecial = menu.find((item) => item.special)
  const selectedItemId = specialItemId || currentSpecial?.id || menu[0]?.id || ''
  const selectedEndsAt =
    specialEndsAt || toDateTimeLocal(currentSpecial?.specialEndsAt)

  function handleChange(e) {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleAdd(e) {
    e.preventDefault()
    const price = Number(values.price)

    if (!values.name.trim() || !(price > 0)) {
      setError('Name and a price above 0 are required.')
      return
    }

    setError('')

    try {
      await addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category.trim() || 'Food',
        photoUrl: values.photoUrl.trim(),
        price,
      })
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSaveSpecial(e) {
    e.preventDefault()
    setSpecialMessage('')

    if (!selectedItemId || !selectedEndsAt) {
      setSpecialMessage('Choose a menu item and end time.')
      return
    }

    try {
      await setDailySpecial(vendorId, menu, selectedItemId, selectedEndsAt)
      setSpecialMessage('Daily special updated.')
    } catch (err) {
      setSpecialMessage(`Could not update special: ${err.message}`)
    }
  }

  return (
    <div className="dash-grid">
      <div className="card">
        <h3>Menu</h3>
        <ul className="cart-list">
          {menu.map((item) => (
            <li key={item.id} className="cart-line">
              <p className="cart-name">
                {item.name} · RM {Number(item.price).toFixed(2)}{' '}
                {item.special && <span className="tag">Special</span>}
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={item.available}
                  onChange={(e) =>
                    setItemAvailable(vendorId, item.id, e.target.checked)
                  }
                />{' '}
                Available
              </label>
              <button
                type="button"
                className="link danger"
                onClick={() => deleteMenuItem(vendorId, item.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <form className="card form" onSubmit={handleAdd}>
          <h3>Add an item</h3>
          {['name', 'description', 'price', 'category', 'photoUrl'].map((f) => (
            <input
              key={f}
              name={f}
              placeholder={f === 'photoUrl' ? 'Photo link (optional)' : f}
              type={f === 'price' ? 'number' : 'text'}
              step={f === 'price' ? '0.10' : undefined}
              value={values[f]}
              onChange={handleChange}
            />
          ))}
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn">
            Add item
          </button>
        </form>

        {menu.length > 0 && (
          <form
            className="card form"
            style={{ marginTop: '1rem' }}
            onSubmit={handleSaveSpecial}
          >
            <h3>Today’s special</h3>
            <label htmlFor="special-item">Dish</label>
            <select
              id="special-item"
              value={selectedItemId}
              onChange={(e) => setSpecialItemId(e.target.value)}
            >
              {menu.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label htmlFor="special-ends-at">Ends at</label>
            <input
              id="special-ends-at"
              type="datetime-local"
              value={selectedEndsAt}
              onChange={(e) => setSpecialEndsAt(e.target.value)}
            />

            {specialMessage && <p role="status">{specialMessage}</p>}
            <button type="submit" className="btn">
              Save special
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default MenuManager
