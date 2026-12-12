import React, { useState } from 'react';
import { X, Send, Star, MessageSquareHeart } from 'lucide-react';
import { formatINR } from '../utils/pricing';

export function EnquiryModal({ product, onClose, onSubmit }) {
  const [buyerName, setBuyerName] = useState('');
  const [requestedQty, setRequestedQty] = useState(100);
  const [targetPrice, setTargetPrice] = useState(
    product ? Math.round(product.wholesalePrice * 0.9) : 150
  );
  const [message, setMessage] = useState('');

  if (!product) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      productId: product.id,
      productTitle: product.title,
      sellerId: product.sellerId,
      buyerName,
      requestedQty: Number(requestedQty),
      targetPrice: Number(targetPrice),
      message,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF9F5] border border-[#DCD6C8] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="px-5 py-4 bg-white border-b border-[#E5E0D5] flex items-center justify-between">
          <h3 className="font-serif-display text-lg font-bold text-[#1B4332]">
            Wholesale Bulk Enquiry
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[#EFECE4] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div className="bg-[#E8F3EC] p-3 rounded-xl text-[#1B4332]">
            <div className="font-bold">{product.title}</div>
            <div className="text-[11px] mt-0.5">
              Listed Wholesale: {formatINR(product.wholesalePrice)}/{product.unit} (Min {product.minWholesaleQty})
            </div>
          </div>

          <div>
            <label className="font-semibold text-[#43524B]">Your Name / Business Name</label>
            <input
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="e.g., GreenLeaf Retail Pvt Ltd"
              className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#43524B]">Bulk Quantity ({product.unit}s)</label>
              <input
                type="number"
                required
                min={product.minWholesaleQty}
                value={requestedQty}
                onChange={(e) => setRequestedQty(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="font-semibold text-[#43524B]">Target Price / {product.unit} (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-[#43524B]">Requirements / Customization</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Packaging, delivery timeline, or custom branding notes..."
              className="w-full mt-1 px-3 py-2 bg-white border border-[#D8D3C8] rounded-lg outline-none focus:border-[#1B4332]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#1B4332] hover:bg-[#143326] text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send Enquiry to Artisan
          </button>
        </form>
      </div>
    </div>
  );
}

export function OrdersView({ orders, enquiries, reviews = [], onSubmitReview }) {
  const steps = ['Pending', 'Packed', 'Shipped', 'Delivered'];
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-3 py-8 space-y-8">
      <div>
        <h2 className="font-serif-display text-2xl font-bold text-[#1B4332]">
          My Orders & Shipment Tracking
        </h2>
        <p className="text-xs text-[#5C6B63] mt-0.5">
          Seller-specific orders stored in your database. Delivered orders prompt for buyer feedback.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-[#E5E0D5] rounded-2xl p-8 text-center text-xs text-[#5C6B63]">
          No orders placed yet. Add products to cart and checkout to create an order.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currentIdx = steps.indexOf(order.status);
            const existingReview = reviews.find((r) => r.orderId === order.id);
            const selectedRating = ratings[order.id] || 5;
            const commentText = comments[order.id] || '';

            return (
              <div key={order.id} className="bg-white border border-[#E5E0D5] rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE1] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1B4332]">{order.id}</span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          order.buyerType?.includes('B2B')
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#E8F3EC] text-[#1B4332]'
                        }`}
                      >
                        {order.buyerType}
                      </span>
                    </div>
                    <div className="text-xs text-[#5C6B63] mt-0.5">
                      Seller: <strong>{order.sellerName}</strong> · Placed on {order.createdAt}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-[#1B4332]">{formatINR(order.total)}</div>
                    <div className="text-[11px] text-[#5C6B63]">{order.paymentMethod}</div>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1.5">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-[#1A2421]">
                      <span>
                        {item.title} × <strong>{item.qty}</strong> ({formatINR(item.unitPrice)}/unit)
                      </span>
                      <span className="font-bold">{formatINR(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                {/* Delivery Stepper */}
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {steps.map((st, idx) => {
                    const done = idx <= currentIdx;
                    return (
                      <div key={st} className="text-center">
                        <div
                          className={`h-1.5 rounded-full mb-1.5 ${
                            done ? 'bg-[#1B4332]' : 'bg-[#E5E0D5]'
                          }`}
                        />
                        <span
                          className={`text-[11px] font-semibold ${
                            done ? 'text-[#1B4332]' : 'text-[#8C9992]'
                          }`}
                        >
                          {st}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Post-Delivery Feedback Recommendation */}
                {order.status === 'Delivered' && (
                  <div className="mt-3 p-4 rounded-xl bg-[#EFFAF3] border border-[#B7DEC6] space-y-2.5 text-xs">
                    {existingReview ? (
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-[#1B4332] flex items-center gap-1.5">
                          <MessageSquareHeart className="w-4 h-4" />
                          Thank you for your feedback! ({existingReview.rating}/5 ★)
                        </div>
                        <span className="text-[#43524B] italic">“{existingReview.comment}”</span>
                      </div>
                    ) : (
                      <>
                        <div className="font-bold text-[#1B4332] flex items-center gap-1.5">
                          <MessageSquareHeart className="w-4 h-4 text-[#D97706]" />
                          Order Delivered! We recommend sharing your product feedback
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRatings((r) => ({ ...r, [order.id]: star }))}
                              className="cursor-pointer p-0.5"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  star <= selectedRating
                                    ? 'fill-[#F59E0B] text-[#F59E0B]'
                                    : 'text-slate-300'
                                }`}
                              />
                            </button>
                          ))}
                          <span className="ml-2 text-[11px] font-semibold text-[#5C6B63]">
                            {selectedRating} / 5 Stars
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <input
                            value={commentText}
                            onChange={(e) =>
                              setComments((c) => ({ ...c, [order.id]: e.target.value }))
                            }
                            placeholder="Share quality, packaging, or artisan feedback..."
                            className="flex-1 min-w-[200px] px-3 py-2 bg-white border border-[#B7DEC6] rounded-lg outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (onSubmitReview) {
                                onSubmitReview({
                                  orderId: order.id,
                                  productId: order.items?.[0]?.productId || '',
                                  buyerName: order.buyerName,
                                  rating: selectedRating,
                                  comment: commentText || 'Great quality rural product!',
                                });
                              }
                            }}
                            className="bg-[#1B4332] hover:bg-[#143326] text-white font-bold px-4 py-2 rounded-lg cursor-pointer"
                          >
                            Submit Feedback
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Wholesale Enquiries */}
      {enquiries.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-serif-display text-xl font-bold text-[#1B4332]">
            My Wholesale Enquiries
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {enquiries.map((enq) => (
              <div key={enq.id} className="bg-white border border-[#E5E0D5] rounded-xl p-4 space-y-1.5 text-xs">
                <div className="flex justify-between font-bold text-[#1B4332]">
                  <span>{enq.productTitle}</span>
                  <span className="bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 rounded-full text-[10px]">
                    {enq.status}
                  </span>
                </div>
                <div className="text-[#5C6B63]">
                  Requested: <strong>{enq.requestedQty} pcs</strong> at target{' '}
                  <strong>{formatINR(enq.targetPrice)}/pc</strong>
                </div>
                <p className="text-[#43524B] italic">“{enq.message}”</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
