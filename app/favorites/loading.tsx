export default function FavoritesLoading() {
  return (
    <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full space-y-6 animate-pulse">
      <div className="h-12 w-56 bg-slate-200 rounded-2xl" />
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-5 lg:gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="aspect-[3/4] bg-slate-200 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
