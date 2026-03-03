
import React from 'react';

// Card Component for displaying stats
export const StatCard = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
    <div className="bg-green-100 p-3 rounded-full">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

// Page Header
export const PageHeader = ({ title, subtitle }) => (
  <div className="mb-6">
    <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
    <p className="text-gray-500 mt-1">{subtitle}</p>
  </div>
);

// Generic Select Input
export const Select = ({ label, options, ...props }) => (
  <div>
    <label className="block mb-2 text-sm font-medium text-gray-900">{label}</label>
    <select {...props} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full p-2.5">
      {options.map((option: any) => (
        typeof option === 'string' ? (
          <option key={option} value={option}>{option}</option>
        ) : (
          <option key={option.value} value={option.value}>{option.label}</option>
        )
      ))}
    </select>
  </div>
);

// Generic Text/Number Input
export const Input = ({ label, ...props }) => (
  <div>
    <label className="block mb-2 text-sm font-medium text-gray-900">{label}</label>
    <input {...props} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full p-2.5" />
  </div>
);

// Button Component
// Fix: Added any type to props to resolve missing children error
export const Button = ({ children, className = '', variant = 'primary', ...props }: any) => {
  const baseClasses = "font-medium rounded-lg text-sm px-5 py-2.5 text-center inline-flex items-center justify-center";
  const variantClasses: any = {
    primary: "text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-300",
    secondary: "text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-200",
    danger: "text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300",
  };
  return (
    <button {...props} className={`${baseClasses} ${variantClasses[variant]} ${className}`.trim()}>
      {children}
    </button>
  );
};

// Modal Component
// Fix: Added any type to props to resolve missing children error
export const Modal = ({ isOpen, onClose, title, children }: any) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg m-4">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center">
            <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/></svg>
            <span className="sr-only">Close modal</span>
          </button>
        </div>
        <div className="p-5 space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
};
