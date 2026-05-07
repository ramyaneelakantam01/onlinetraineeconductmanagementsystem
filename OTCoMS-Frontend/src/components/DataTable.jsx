import React, { useMemo, useState } from 'react'
import { useReactTable, getCoreRowModel, getFilteredRowModel, getSortedRowModel, flexRender } from '@tanstack/react-table'
import { FiSearch, FiChevronUp, FiChevronDown, FiChevronsLeft, FiChevronLeft, FiChevronRight, FiChevronsRight } from 'react-icons/fi'

import './DataTable.css'

const DefaultColumnFilter = ({ column, table }) => {
  const firstValue = table.getPreFilteredRowModel().flatRows[0]?.getValue(column.id)
  return (
    <input
      value={column.getFilterValue() ?? ''}
      onChange={(e) => column.setFilterValue(e.target.value)}
      placeholder={typeof firstValue === 'string' ? `Filter ${column.id}` : `Filter`}
      className="form-control form-control-sm"
    />
  )
}

// eslint-disable-next-line no-unused-vars
export default function DataTable({ columns, data, page, size, totalPages, totalItems, onPageChange, onPageSizeChange, rowKey = 'id', initialSort = [] }) {
  const [globalFilter, setGlobalFilter] = useState('')

  // DEBUG: log columns & sample rows when data changes so users can inspect mapping
  React.useEffect(() => {
    try {
      // compact preview to make it easy to paste into a chat if needed
      const compactCols = (columns || []).map(c => ({ header: c.header, accessorKey: c.accessorKey }))
      console.debug('[DataTable] columns:', compactCols)
      console.debug('[DataTable] data length:', (data || []).length, 'page:', page, 'size:', size, 'totalPages:', totalPages, 'totalItems:', totalItems)
      if ((data || []).length > 0) console.debug('[DataTable] first row sample:', data[0])
    } catch (err) {
      console.debug('[DataTable] debug error', err)
    }
  }, [columns, data, page, size, totalPages, totalItems])

  const colDefs = useMemo(() => columns.map(c => {
    // Only include the 'cell' property when provided — otherwise let react-table use the defaultColumn.cell
    const def = { ...c, enableColumnFilter: true }
    if (c.cell) def.cell = c.cell
    return def
  }), [columns])

  const table = useReactTable({
    data: data || [],
    columns: colDefs,
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    defaultColumn: {
      cell: (info) => info.getValue(),
      Filter: DefaultColumnFilter
    }
  })

  const changePage = (newPage) => {
    if (newPage < 0 || newPage >= totalPages) return
    onPageChange && onPageChange(newPage)
  }

  return (
    <div className="data-table-wrapper">
      {/* Header Section with Search & Controls */}
      <div className="data-table-header">
        <div className="search-container">
          <FiSearch className="search-icon" />
          <input 
            className="search-input" 
            placeholder="Search current page..." 
            value={globalFilter} 
            onChange={(e)=>setGlobalFilter(e.target.value)} 
          />
        </div>
        <div className="controls-container">
          <div className="total-items">
            <span className="total-label">Total:</span>
            <span className="total-value">{totalItems ?? 0}</span>
          </div>
          <select 
            className="page-size-select" 
            value={size} 
            onChange={(e)=> onPageSizeChange && onPageSizeChange(Number(e.target.value))}
          >
            {[5,10,20,50,100].map(s=> <option key={s} value={s}>{s} rows/page</option>)}
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id} className={header.column.getCanSort() ? 'sortable' : ''}>
                    {header.isPlaceholder ? null : (
                      <div className="header-content">
                        <span className="header-text">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </span>
                        {header.column.getCanSort() && (
                          <button 
                            className="sort-button"
                            onClick={header.column.getToggleSortingHandler()}
                            title="Click to sort"
                          >
                            {header.column.getIsSorted() === 'asc' && <FiChevronUp />}
                            {header.column.getIsSorted() === 'desc' && <FiChevronDown />}
                            {!header.column.getIsSorted() && <span className="sort-default">⇅</span>}
                          </button>
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr className="empty-row">
                <td colSpan={columns.length} className="empty-cell">
                  <div className="empty-message">No data available</div>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => {
                const visibleCells = row.getVisibleCells()
                const rawValues = visibleCells.map(cell => {
                  try { return typeof cell.getValue === 'function' ? cell.getValue() : undefined } catch { return undefined }
                })
                const allEmpty = rawValues.every(v => v === null || v === undefined || v === '')

                return (
                  <tr key={row.original[rowKey] ?? row.id} className="data-row">
                    {allEmpty ? (
                      <td colSpan={columns.length} className="debug-cell">
                        <pre>{JSON.stringify(row.original, null, 2)}</pre>
                      </td>
                    ) : (
                      visibleCells.map(cell => (
                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      ))
                    )}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Section with Pagination */}
      <div className="data-table-footer">
        <div className="pagination-info">
          Page <span className="page-number">{page + 1}</span> of <span className="page-number">{totalPages ?? 1}</span>
        </div>
        <div className="pagination-controls">
          <button 
            className="pagination-button" 
            onClick={()=>changePage(0)} 
            disabled={page <= 0}
            title="First page"
          >
            <FiChevronsLeft />
          </button>
          <button 
            className="pagination-button" 
            onClick={()=>changePage(page - 1)} 
            disabled={page <= 0}
            title="Previous page"
          >
            <FiChevronLeft />
          </button>
          <button 
            className="pagination-button" 
            onClick={()=>changePage(page + 1)} 
            disabled={page + 1 >= (totalPages ?? 1)}
            title="Next page"
          >
            <FiChevronRight />
          </button>
          <button 
            className="pagination-button" 
            onClick={()=>changePage((totalPages ?? 1) - 1)} 
            disabled={page + 1 >= (totalPages ?? 1)}
            title="Last page"
          >
            <FiChevronsRight />
          </button>
        </div>
      </div>
    </div>
  )
}
