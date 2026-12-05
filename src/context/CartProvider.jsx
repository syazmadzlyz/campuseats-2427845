import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])

  const addToCart = useCallback(
    (item) => {
      if (!item.available) {
        return
      }

      setCart((previousCart) => {
        const existingLine = previousCart.find(
          (line) => line.item.id === item.id
        )

        if (existingLine) {
          return previousCart.map((line) =>
            line.item.id === item.id
              ? { ...line, qty: line.qty + 1 }
              : line
          )
        }

        return [...previousCart, { item, qty: 1 }]
      })
    },
    [setCart]
  )

  const changeQty = useCallback(
    (itemId, delta) => {
      setCart((previousCart) =>
        previousCart
          .map((line) =>
            line.item.id === itemId
              ? { ...line, qty: line.qty + delta }
              : line
          )
          .filter((line) => line.qty > 0)
      )
    },
    [setCart]
  )

  const removeFromCart = useCallback(
    (itemId) => {
      setCart((previousCart) =>
        previousCart.filter((line) => line.item.id !== itemId)
      )
    },
    [setCart]
  )

  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0)
    const total = cart.reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0
    )

    return {
      cart,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      clearCart,
    }
  }, [cart, addToCart, changeQty, removeFromCart, clearCart])

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export default CartProvider
