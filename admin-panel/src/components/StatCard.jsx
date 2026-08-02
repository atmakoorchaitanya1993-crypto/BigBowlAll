export default function StatCard({title,value,icon}) {

  return (

    <div className="bg-white shadow rounded-xl p-4 flex items-center justify-between">

      <div>
        <p className="text-gray-500">{title}</p>
        <h2 className="text-2xl font-bold">{value}</h2>
      </div>

      <div className="text-yellow-500 text-3xl">
        {icon}
      </div>

    </div>
  );
}