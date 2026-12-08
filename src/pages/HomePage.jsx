import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import VendorCard from '../components/VendorCard.jsx'
import SpecialBanner from '../components/SpecialBanner.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useSpecials } from '../hooks/useSpecials.js'
import { useVendors } from '../hooks/useVendors.js'

function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const specials = useSpecials(vendors)
  const [searchParams] = useSearchParams()
  const focusSpecial = searchParams.get('view') === 'special'
  const specialsRef = useRef(null)

  useEffect(() => {
    if (focusSpecial && !loading && specialsRef.current) {
      specialsRef.current.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    }
  }, [focusSpecial, loading])

  if (loading) {
    return <Loading />
  }

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={reload}
      />
    )
  }

  if (vendors.length === 0) {
    return <p className="muted">No vendors available yet.</p>
  }

  const vendorsSection = (
    <section>
      <h2 className="section-title">Choose a vendor</h2>

      <div className="vendor-grid">
        {vendors.map((vendor) => (
          <VendorCard
            key={vendor.id}
            vendor={vendor}
          />
        ))}
      </div>
    </section>
  )

  const specialsSection = (
    <section
      id="specials"
      ref={specialsRef}
      className={focusSpecial ? 'special-focus' : undefined}
    >
      <h2 className="section-title">Today's specials</h2>

      {specials.length === 0 ? (
        <p className="muted">
          No specials available today.
        </p>
      ) : (
        <div className="grid">
          {specials.map(({ vendor, item }) => (
            <div key={item.id}>
              <p>
                <Link to={`/vendor/${vendor.id}`}>
                  {vendor.name} — View menu
                </Link>
              </p>

              <SpecialBanner item={item} />
            </div>
          ))}
        </div>
      )}
    </section>
  )

  return focusSpecial ? (
    <>
      {specialsSection}
      {vendorsSection}
    </>
  ) : (
    <>
      {vendorsSection}
      {specialsSection}
    </>
  )
}

export default HomePage
