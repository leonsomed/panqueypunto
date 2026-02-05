import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './App.css'

type Sale = {
  id: string
  small: number
  large: number
  description: string
  date: string
}

function App() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [bananas, setBananas] = useState(0)
  const [saleSmall, setSaleSmall] = useState('')
  const [saleLarge, setSaleLarge] = useState('')
  const [saleDescription, setSaleDescription] = useState('')
  const [sales, setSales] = useState<Sale[]>(() => JSON.parse(localStorage.getItem('panques_sales') ?? '[]') as Sale[])

  useEffect(() => {
    localStorage.setItem('panques_sales', JSON.stringify(sales))
  }, [sales])


  const { maxSmall, maxLarge, remainder } = useMemo(() => {
    const batches = Math.floor(bananas / 3)
    return {
      maxSmall: batches * 4,
      maxLarge: batches,
      remainder: bananas % 3,
    }
  }, [bananas])

  const filteredSales = useMemo(
    () => sales.filter((sale) => sale.date === selectedDate),
    [sales, selectedDate]
  )

  const totals = useMemo(() => {
    return filteredSales.reduce(
      (acc, sale) => {
        acc.small += sale.small
        acc.large += sale.large
        return acc
      },
      { small: 0, large: 0 }
    )
  }, [filteredSales])

  const totalSoldInSmall = totals.small + totals.large * 4
  const availableSmall = maxSmall - totalSoldInSmall
  const availableLarge = Math.floor(availableSmall / 4)
  const availableSmallRemainder = availableSmall % 4
  const moduloRuleRaw = Math.abs((totals.small % 4) - 4)
  const moduloRuleResult = moduloRuleRaw === 4 ? 0 : moduloRuleRaw

  const handleAddSale = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const small = Math.max(0, Number(saleSmall) || 0)
    const large = Math.max(0, Number(saleLarge) || 0)
    const description = saleDescription.trim()

    if (small === 0 && large === 0) {
      return
    }

    setSales((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        small,
        large,
        description,
        date: selectedDate,
      },
    ])

    setSaleSmall('')
    setSaleLarge('')
    setSaleDescription('')
  }

  const handleDeleteSale = (id: string) => {
    setSales((prev) => prev.filter((sale) => sale.id !== id))
  }

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <p className="eyebrow">Panel de administración</p>
          <h1>Panqués y ventas</h1>
        </div>
        <div className="rule">
          <p>Regla base</p>
          <strong>3 plátanos → 4 panqués pequeños o 1 grande</strong>
        </div>
      </header>

      <main className="grid">
        <section className="card">
          <h2>Horneado posible</h2>
          <form className="form">
            <label className="field">
              <span>Número de plátanos disponibles</span>
              <input
                type="number"
                min={0}
                step={1}
                value={bananas}
                onChange={(event) =>
                  setBananas(Math.max(0, Number(event.target.value) || 0))
                }
                placeholder="Ej. 9"
              />
            </label>
          </form>
          <div className="result">
            <p>
              Con <strong>{bananas}</strong> plátanos puedes hornear hasta{' '}
              <strong>{maxSmall}</strong> panqués pequeños o{' '}
              <strong>{maxLarge}</strong> panqué(s) grande(s).
            </p>
            <p className="muted">
              Plátanos sin usar: {remainder} (no completan una regla de 3).
            </p>
          </div>
        </section>

        <section className="card">
          <h2>Ventas registradas</h2>
          <label className="field">
            <span>Fecha seleccionada</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </label>
          <form className="form" onSubmit={handleAddSale}>
            <label className="field">
              <span>Panqués pequeños vendidos</span>
              <input
                type="number"
                min={0}
                step={1}
                value={saleSmall}
                onChange={(event) => setSaleSmall(event.target.value)}
                placeholder="0"
              />
            </label>
            <label className="field">
              <span>Panqués grandes vendidos</span>
              <input
                type="number"
                min={0}
                step={1}
                value={saleLarge}
                onChange={(event) => setSaleLarge(event.target.value)}
                placeholder="0"
              />
            </label>
            <label className="field field--full">
              <span>Descripción de la venta</span>
              <textarea
                rows={3}
                value={saleDescription}
                onChange={(event) => setSaleDescription(event.target.value)}
                placeholder="Ej. Pedido de la cafetería del centro."
              />
            </label>
            <button type="submit">Agregar venta</button>
          </form>
          <div className="totals">
            <div>
              <p className="muted">Total pequeños</p>
              <strong>{totals.small}</strong>
            </div>
            <div>
              <p className="muted">Total grandes</p>
              <strong>{totals.large}</strong>
            </div>
          </div>
          <div className="sales">
            {filteredSales.length === 0 ? (
              <p className="muted">
                Aún no hay ventas registradas. Agrega la primera arriba.
              </p>
            ) : (
              filteredSales.map((sale) => (
                <article key={sale.id} className="sale">
                  <p className="sale__amounts">
                    {sale.small} pequeños · {sale.large} grandes
                  </p>
                  {sale.description ? (
                    <p className="sale__description">{sale.description}</p>
                  ) : (
                    <p className="muted">Sin descripción</p>
                  )}
                  <div className="sale__footer">
                    <button
                      type="button"
                      className="button button--ghost"
                      onClick={() => handleDeleteSale(sale.id)}
                    >
                      Eliminar venta
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <section className="card card--compact">
          <h2>Panqués disponibles</h2>
          <p>
            Diferencia entre lo que se puede hornear con{' '}
            <strong>{bananas}</strong> plátanos y lo vendido: quedan{' '}
            <strong>{availableSmall}</strong> panqués pequeños.
          </p>
          <p className="muted">
            Equivalencia: {availableLarge} panqués grandes y{' '}
            {availableSmallRemainder} panqués pequeños.
          </p>
          <div className="result">
            <p className="muted">
              Disponibles pequeños (regla adicional):{' '}
              <strong>{moduloRuleResult}</strong>
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
