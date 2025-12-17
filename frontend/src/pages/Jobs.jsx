import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import Header from "../components/Shared/Header";
import Footer from "../components/Shared/Footer";
import FilterCard from "../components/Jobs/FilterCard";
import Job from "../components/Jobs/Job";

const Jobs = () => {
  const { allJobs, searchedQuery } = useSelector((store) => store.job);
  const [filterJobs, setFilterJobs] = useState(allJobs);

  useEffect(() => {
    if (searchedQuery) {
      const filteredJobs = allJobs.filter((job) =>
        [job.title, job.description, job.location].some((field) =>
          field.toLowerCase().includes(searchedQuery.toLowerCase())
        )
      );
      setFilterJobs(filteredJobs);
    } else {
      setFilterJobs(allJobs);
    }
  }, [allJobs, searchedQuery]);

  return (
    <>
      <Header />
      <div className="max-w-full mx-auto px-0 mt-25">
        <div className="flex flex-col md:flex-row gap-0">
          {/* Filter Sidebar */}
          <div>
            <FilterCard />
          </div>

          {/* Job Listings */}
          <div className="pb-5 flex-1 px-4">
            {filterJobs.length <= 0 ? (
              <span className="text-center block text-gray-500">
                Job not found
              </span>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                {filterJobs.map((job) => (
                  <motion.div
                    key={job._id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full"
                  >
                    <Job job={job} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Jobs;
