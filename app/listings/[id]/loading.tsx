export default function ListingDetailLoading() {
  return (
    <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
      <div className="lg:col-span-7 space-y-4">
        <div className="aspect-[4/3] bg-slate-200 rounded-3xl" />
        <div className="h-44 bg-slate-200 rounded-3xl" />
      </div>
      <div className="lg:col-span-5">
        <div className="h-96 bg-slate-200 rounded-3xl" />
      </div>
    </div>
  )
}
