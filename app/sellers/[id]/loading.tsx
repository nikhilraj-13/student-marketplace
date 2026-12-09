export default function SellerProfileLoading() {
  return (
    <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full space-y-6 animate-pulse">
      <div className="h-36 bg-slate-200 rounded-3xl" />
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-[3/4] bg-slate-200 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
