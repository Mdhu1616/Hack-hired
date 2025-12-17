import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setSearchedQuery } from "../../redux/jobSlice";
import { MapPin, Briefcase } from "lucide-react";

const filterData = [
  {
    filterType: "Location",
    array: [
      "All",
      "Delhi NCR",
      "Bangalore",
      "Hyderabad",
      "Pune",
      "Chennai",
      "Mumbai",
    ],
    icon: MapPin,
  },
  {
    filterType: "Industry",
    array: [
      "Frontend Developer",
      "Backend Developer",
      "Data Science",
      "FullStack Developer",
      "Nextjs Developer",
    ],
    icon: Briefcase,
  },
];

const FilterCard = () => {
  const [selectedValue, setSelectedValue] = useState("");
  const [expandedSection, setExpandedSection] = useState("Location");
  const dispatch = useDispatch();

  const changeHandler = (event) => {
    setSelectedValue(event.target.value);
  };

  const toggleSection = (filterType) => {
    setExpandedSection(expandedSection === filterType ? null : filterType);
  };

  useEffect(() => {
    if (selectedValue) {
      dispatch(setSearchedQuery(selectedValue === "All" ? "" : selectedValue));
    }
  }, [selectedValue, dispatch]);

  return (
    <div className="sticky top-24 bg-[#FBF9F5] p-6 rounded-lg shadow-lg w-72 h-fit border border-gray-200 ml-5">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">Filter Jobs</h2>
        <span className="text-3xl">⚙️</span>
      </div>
      <div className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mb-6"></div>

      {filterData.map((data, index) => {
        const IconComponent = data.icon;
        const isExpanded = expandedSection === data.filterType;

        return (
          <div key={index} className="mb-6">
            <button
              onClick={() => toggleSection(data.filterType)}
              className="w-full flex items-center justify-between p-3 bg-white rounded-lg border border-gray-300 hover:border-blue-500 hover:shadow-md transition duration-200 mb-3"
            >
              <div className="flex items-center gap-2">
                <IconComponent className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-700">{data.filterType}</h3>
              </div>
              <span className={`text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {isExpanded && (
              <div className="bg-white border border-gray-300 rounded-lg p-4 space-y-2 animate-fadeIn">
                {data.array.map((item, idx) => (
                  <label
                    key={idx}
                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer transition"
                  >
                    <input
                      type="radio"
                      name={data.filterType.toLowerCase()}
                      value={item}
                      className="w-4 h-4 accent-blue-600 cursor-pointer"
                      checked={selectedValue === item}
                      onChange={changeHandler}
                    />
                    <span className="text-gray-700 font-medium">{item}</span>
                    {selectedValue === item && (
                      <span className="ml-auto text-blue-600 font-bold">✓</span>
                    )}
                  </label>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {selectedValue && (
        <button
          onClick={() => {
            setSelectedValue("");
            dispatch(setSearchedQuery(""));
          }}
          className="w-full mt-6 py-2 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-md transition duration-200"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
};

export default FilterCard;
