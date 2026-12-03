import axios from 'axios'

const api = axios.create({ baseURL: '/api/invoices' })

function map(inv) {
  return {
    id: inv.id,
    vendor: inv.vendorName || '',
    invoiceNumber: inv.invoiceNumber || '',
    date: inv.invoiceDate || '',
    dueDate: inv.dueDate || '',
    amount: Number(inv.totalAmount) || 0,
    subtotal: Number(inv.subtotal) || 0,
    tax: Number(inv.taxAmount) || 0,
    status: mapStatus(inv.status),
    confidence: inv.validationIssues && !inv.validationIssues.includes('No validation') ? 60 : 95,
    duplicate: (inv.validationIssues || '').toLowerCase().includes('duplicate'),
    fileName: inv.originalFileName || '',
    validationIssues: inv.validationIssues || null,
    items: (inv.items || []).map(i => ({
      description: i.description || '',
      quantity: Number(i.quantity) || 0,
      unitPrice: Number(i.unitPrice) || 0,
      total: Number(i.lineTotal) || 0,
    })),
  }
}

function mapStatus(s) {
  switch (s) {
    case 'APPROVED': return 'APPROVED'
    case 'REJECTED': return 'REJECTED'
    case 'READY_FOR_REVIEW': return 'REVIEW'
    case 'NEEDS_REVIEW': return 'PENDING'
    default: return 'PENDING'
  }
}

export async function getInvoices() {
  const { data } = await api.get('')
  return data.map(map)
}

export async function getInvoiceById(id) {
  const { data } = await api.get(`/${id}`)
  return map(data)
}

export async function uploadInvoice(file) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return map(data)
}

export async function updateInvoice(id, invoice) {
  const payload = {
    vendorName: invoice.vendor,
    invoiceNumber: invoice.invoiceNumber,
    invoiceDate: invoice.date || null,
    dueDate: invoice.dueDate || null,
    subtotal: invoice.subtotal,
    taxAmount: invoice.tax,
    totalAmount: invoice.amount,
    items: (invoice.items || []).map(i => ({
      description: i.description,
      quantity: Number(i.quantity),
      unitPrice: Number(i.unitPrice),
      lineTotal: Number(i.total),
    })),
  }
  const { data } = await api.put(`/${id}`, payload)
  return map(data)
}

export async function validateInvoice(id) {
  const { data } = await api.post(`/${id}/validate`)
  return map(data)
}

export async function approveInvoice(id) {
  const { data } = await api.post(`/${id}/approve`)
  return map(data)
}

export async function rejectInvoice(id) {
  const { data } = await api.post(`/${id}/reject`)
  return map(data)
}

export function checkDuplicate(candidate, invoices) {
  return invoices.some(i =>
    i.id !== candidate.id &&
    i.vendor?.trim().toLowerCase() === candidate.vendor?.trim().toLowerCase() &&
    i.invoiceNumber?.trim().toLowerCase() === candidate.invoiceNumber?.trim().toLowerCase()
  )
}