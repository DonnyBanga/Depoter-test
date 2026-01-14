import CustomerEditForm from "@/components/form/CustomerEditForm";



export type Params = { [key: string]: string | string[] | undefined }
export type SearchParams = { [key: string]: string | string[] | undefined }

export default async function CustomerEntryEdit({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {


  const param = await params;
  const searchParam = await searchParams;
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm w-full max-w-sm">
        <CustomerEditForm param={param} searchParam={searchParam} />

      </div>
    </div>
  )
}
