import React, { useContext, useState, useEffect } from 'react';
import { CSVDownloader } from 'react-papaparse';
import {
  Table,
  TableHeader,
  TableCell,
  TableFooter,
  TableContainer,
  Select,
  Input,
  Card,
  CardBody,
  Pagination,
  Button,
  Modal,
  ModalBody,
  ModalFooter,
} from '@windmill/react-ui';
import { IoCloudDownloadOutline } from 'react-icons/io5';
import { FiCheck, FiX, FiEdit } from 'react-icons/fi';

import orderData from '../utils/orders';
import useAsync from '../hooks/useAsync';
import useFilter from '../hooks/useFilter';
import NotFound from '../components/table/NotFound';
import OrderServices from '../services/OrderServices';
import Loading from '../components/preloader/Loading';
import OrderTable from '../components/order/OrderTable';
import PageTitle from '../components/Typography/PageTitle';
import axios from 'axios';
import AdminServices from '../services/AdminServices';
import { AdminContext } from '../context/AdminContext';
import OrderDrawer from '../components/drawer/OrderDrawer';
import { SidebarContext } from '../context/SidebarContext';
import MainDrawer from '../components/drawer/MainDrawer';
import { FiPlus } from 'react-icons/fi';
import { notifySuccess, notifyError } from '../utils/toast';

const Orders = () => {
  const { data, loading } = useAsync(OrderServices.getAllOrders);
  const { toggleDrawer, setIsUpdate } = useContext(SidebarContext);
  const {
    orderRef,
    status,
    time,
    setStatus,
    setTime,
    handleChangePage,
    totalResults,
    resultsPerPage,
    dataTable,
    serviceData,
    handleSubmitOrder,
  } = useFilter(data);

  const [selectedOrders, setSelectedOrders] = useState([]);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSelectOrder = (orderId) => {
    setSelectedOrders((prev) => {
      if (prev.includes(orderId)) {
        return prev.filter((id) => id !== orderId);
      } else {
        return [...prev, orderId];
      }
    });
  };

  const handleSelectAll = () => {
    const currentPageOrderIds = dataTable.map((order) => order._id);
    const allCurrentPageSelected = currentPageOrderIds.every((id) =>
      selectedOrders.includes(id)
    );

    if (allCurrentPageSelected) {
      setSelectedOrders((prev) =>
        prev.filter((id) => !currentPageOrderIds.includes(id))
      );
    } else {
      const newSelected = [...selectedOrders];
      currentPageOrderIds.forEach((id) => {
        if (!newSelected.includes(id)) {
          newSelected.push(id);
        }
      });
      setSelectedOrders(newSelected);
    }
  };

  const handleClearSelection = () => {
    setSelectedOrders([]);
  };

  const handleBatchStatusChange = (status) => {
    setTargetStatus(status);
    setIsBatchModalOpen(true);
  };

  const confirmBatchStatusChange = async () => {
    if (!targetStatus) return;

    setIsProcessing(true);
    try {
      const updatePromises = selectedOrders.map((orderId) =>
        OrderServices.updateOrder(orderId, { status: targetStatus })
      );

      await Promise.all(updatePromises);
      notifySuccess(`Successfully updated ${selectedOrders.length} orders to ${targetStatus}`);
      setIsUpdate(true);
      setSelectedOrders([]);
      setIsBatchModalOpen(false);
      setTargetStatus('');
    } catch (err) {
      notifyError(err.message || 'Failed to update orders');
    } finally {
      setIsProcessing(false);
    }
  };

  const currentPageOrderIds = dataTable.map((order) => order._id);
  const isAllCurrentPageSelected =
    currentPageOrderIds.length > 0 &&
    currentPageOrderIds.every((id) => selectedOrders.includes(id));
  const isSomeCurrentPageSelected =
    currentPageOrderIds.some((id) => selectedOrders.includes(id)) &&
    !isAllCurrentPageSelected;

  useEffect(() => {
    setSelectedOrders([]);
  }, [status, time]);

  return (
    <>
      <PageTitle>Orders</PageTitle>
      {/* <MainDrawer>
        <OrderDrawer />
      </MainDrawer> */}
      <Card className="min-w-0 shadow-xs overflow-hidden bg-white dark:bg-gray-800 mb-5">
        <CardBody>
          <form
            onSubmit={handleSubmitOrder}
            className="py-3 grid gap-4 lg:gap-6 xl:gap-6 md:grid-cols-4 xl:grid-cols-4"
          >
            <div>
              <Input
                ref={orderRef}
                type="search"
                className="hidden border h-12 text-sm focus:outline-none w-full bg-gray-100 border-transparent focus:bg-white"
                placeholder="Search by phone"
              />
            </div>
            <div>
              <Select
                onChange={(e) => setStatus(e.target.value)}
                className="hidden border h-12 text-sm focus:outline-none w-full bg-gray-100 border-transparent focus:bg-white"
              >
                <option value="Status" defaultValue hidden>
                  Status
                </option>
                <option value="Delivered">Delivered</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Cancel">Cancel</option>
              </Select>
            </div>
            <div>
              <Select
                onChange={(e) => setTime(e.target.value)}
                className="border h-12 text-sm focus:outline-none hidden w-full bg-gray-100 border-transparent focus:bg-white"
              >
                <option value="Order limits" defaultValue hidden>
                  Order limits
                </option>
                <option value="5">Last 5 days orders</option>
                <option value="7">Last 7 days orders</option>
                <option value="15">Last 15 days orders</option>
                <option value="30">Last 30 days orders</option>
              </Select>
            </div>
            <div className='flex'>
              {/* <CSVDownloader data={orderData} filename={'orders'}>
                <button className="flex items-center justify-center text-sm leading-5 h-12 w-full text-center transition-colors duration-150 font-medium focus:outline-none px-6 py-2 rounded-md text-white bg-green-500 border border-transparent active:bg-green-600 hover:bg-green-600 focus:ring focus:ring-purple-300">
                  Downloaed all Orders
                  <span classNam="ml-2 text-base">
                    <IoCloudDownloadOutline />
                  </span>
                </button>
              </CSVDownloader> */}
              <Button onClick={toggleDrawer} className="hidden w-full md:w-56 lg:w-56 xl:w-56 rounded-md h-12">
                <span className="mr-3">
                  <FiPlus />
                </span>
                Add Order
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {selectedOrders.length > 0 && (
        <Card className="min-w-0 shadow-xs overflow-hidden bg-green-50 dark:bg-green-900 mb-5 border-2 border-green-200 dark:border-green-700">
          <CardBody>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-green-700 dark:text-green-300 font-semibold">
                  <FiCheck className="inline mr-2" />
                  {selectedOrders.length} order(s) selected
                </span>
                <Button
                  layout="outline"
                  size="small"
                  onClick={handleClearSelection}
                  className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-600 dark:text-red-400"
                >
                  <FiX className="mr-1" />
                  Clear
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Batch Action:
                </span>
                <Select
                  className="w-40 h-10"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleBatchStatusChange(e.target.value);
                      e.target.value = '';
                    }
                  }}
                >
                  <option value="" disabled hidden>
                    Change Status
                  </option>
                  <option value="Delivered">Delivered</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Cancel">Cancel</option>
                </Select>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {loading ? (
        <Loading loading={loading} />
      ) : serviceData.length !== 0 ? (
        <TableContainer className="mb-8">
          <Table>
            <TableHeader>
              <tr>
                <TableCell>
                  <input
                    type="checkbox"
                    checked={isAllCurrentPageSelected}
                    ref={(el) => {
                      if (el) {
                        el.indeterminate = isSomeCurrentPageSelected;
                      }
                    }}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
                  />
                </TableCell>
                <TableCell>SR NO</TableCell>
                <TableCell>Time</TableCell>
                <TableCell>Shipping Address</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Method</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell className="text-center">Status</TableCell>
                <TableCell className="text-center">Action</TableCell>
                <TableCell className="text-right">Invoice</TableCell>
              </tr>
            </TableHeader>
            <OrderTable
              orders={dataTable}
              selectedOrders={selectedOrders}
              onSelectOrder={handleSelectOrder}
            />
          </Table>
          <TableFooter>
            <Pagination
              totalResults={totalResults}
              resultsPerPage={resultsPerPage}
              onChange={handleChangePage}
              label="Table navigation"
            />
          </TableFooter>
        </TableContainer>
      ) : (
        <NotFound title="Order" />
      )}

      <Modal isOpen={isBatchModalOpen} onClose={() => setIsBatchModalOpen(false)}>
        <ModalBody className="text-center custom-modal px-8 pt-6 pb-4">
          <span className="flex justify-center text-3xl mb-6 text-green-500">
            <FiEdit />
          </span>
          <h2 className="text-xl font-medium mb-3">
            Confirm Batch Status Change
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            You are about to change the status of{' '}
            <span className="font-semibold text-green-600 dark:text-green-400">
              {selectedOrders.length} order(s)
            </span>{' '}
            to{' '}
            <span className="font-semibold text-green-600 dark:text-green-400">
              {targetStatus}
            </span>
            .
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            This action cannot be undone. Are you sure you want to proceed?
          </p>
        </ModalBody>
        <ModalFooter className="justify-center">
          <Button
            className="w-full sm:w-auto hover:bg-white hover:border-gray-50"
            layout="outline"
            onClick={() => {
              setIsBatchModalOpen(false);
              setTargetStatus('');
            }}
            disabled={isProcessing}
          >
            No, Cancel
          </Button>
          <Button
            onClick={confirmBatchStatusChange}
            className="w-full sm:w-auto bg-green-500 hover:bg-green-600"
            disabled={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Yes, Update'}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default Orders;
