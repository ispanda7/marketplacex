'use client'

import { useState } from 'react'
import { CreditCard, Plus, Trash2, Loader2 } from 'lucide-react'

interface BankCard {
  id: string
  type: 'bank' | 'card'
  name: string
  accountNumber?: string
  bankName?: string
  cardNumber?: string
  cardHolder?: string
  expiryDate?: string
  isDefault: boolean
}

export default function ProfileBankCards() {
  const [cards, setCards] = useState<BankCard[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [formType, setFormType] = useState<'bank' | 'card'>('card')

  const [formData, setFormData] = useState({
    name: '',
    accountNumber: '',
    bankName: '',
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
  })

  const handleAdd = () => {
    // TODO: Implement API call
    const newCard: BankCard = {
      id: Date.now().toString(),
      type: formType,
      name: formData.name,
      accountNumber: formData.accountNumber,
      bankName: formData.bankName,
      cardNumber: formData.cardNumber,
      cardHolder: formData.cardHolder,
      expiryDate: formData.expiryDate,
      isDefault: cards.length === 0,
    }
    setCards([...cards, newCard])
    setShowAddForm(false)
    setFormData({
      name: '',
      accountNumber: '',
      bankName: '',
      cardNumber: '',
      cardHolder: '',
      expiryDate: '',
      cvv: '',
    })
  }

  const handleDelete = (id: string) => {
    if (confirm('คุณต้องการลบบัญชีนี้หรือไม่?')) {
      setCards(cards.filter((card) => card.id !== id))
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center">
          <CreditCard className="w-6 h-6 mr-2 text-[var(--primary)]" />
          บัญชีธนาคาร & บัตร
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-2 px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มบัญชี/บัตร</span>
        </button>
      </div>

      {showAddForm && (
        <div className="mb-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">ประเภท</label>
            <div className="flex space-x-4">
              <button
                onClick={() => setFormType('card')}
                className={`px-4 py-2 rounded-lg ${
                  formType === 'card'
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-white border border-gray-300'
                }`}
              >
                บัตรเครดิต/เดบิต
              </button>
              <button
                onClick={() => setFormType('bank')}
                className={`px-4 py-2 rounded-lg ${
                  formType === 'bank'
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-white border border-gray-300'
                }`}
              >
                บัญชีธนาคาร
              </button>
            </div>
          </div>

          {formType === 'card' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  หมายเลขบัตร <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.cardNumber}
                  onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อผู้ถือบัตร <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.cardHolder}
                  onChange={(e) => setFormData({ ...formData, cardHolder: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="ชื่อ-นามสกุล"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    วันหมดอายุ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="MM/YY"
                    maxLength={5}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CVV <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.cvv}
                    onChange={(e) => setFormData({ ...formData, cvv: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="123"
                    maxLength={3}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อบัญชี <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="ชื่อ-นามสกุล"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ธนาคาร <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="เช่น กสิกรไทย, กรุงเทพ, ไทยพาณิชย์"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  หมายเลขบัญชี <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="เลขบัญชี"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => {
                setShowAddForm(false)
                setFormData({
                  name: '',
                  accountNumber: '',
                  bankName: '',
                  cardNumber: '',
                  cardHolder: '',
                  expiryDate: '',
                  cvv: '',
                })
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)]"
            >
              บันทึก
            </button>
          </div>
        </div>
      )}

      {cards.length === 0 ? (
        <div className="text-center py-12">
          <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">ยังไม่มีบัญชีธนาคารหรือบัตร</p>
          <p className="text-sm text-gray-500">เพิ่มบัญชีหรือบัตรเพื่อความสะดวกในการชำระเงิน</p>
        </div>
      ) : (
        <div className="space-y-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className="p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-[var(--primary)] rounded-lg flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{card.name || card.bankName}</h3>
                    {card.type === 'card' ? (
                      <p className="text-sm text-gray-600">
                        **** **** **** {card.cardNumber?.slice(-4)}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-600">
                        {card.bankName} - {card.accountNumber}
                      </p>
                    )}
                    {card.isDefault && (
                      <span className="inline-block mt-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                        เริ่มต้น
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(card.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

