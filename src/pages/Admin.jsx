import Navbar from "../components/Navbar";

export default function Admin() {
  return (
    <div>
      <Navbar />

      <div className="p-6">
        <h1 className="text-3xl mb-6">Admin Dashboard</h1>

        <div className="bg-gray-800 text-white p-4 rounded mb-4">
          <h2 className="text-xl">Build DApp</h2>
          <p>Budget: $300</p>

          <div className="mt-4 flex gap-4">
            <button className="bg-green-600 px-4 py-2 rounded">
              Accept
            </button>
            <button className="bg-red-600 px-4 py-2 rounded">
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}