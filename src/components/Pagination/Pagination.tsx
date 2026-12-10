import ReactPaginateModule from 'react-paginate';
import css from './Pagination.module.css';

// Vite 8 may expose the CommonJS default through a nested default property.
const ReactPaginate =
  'default' in ReactPaginateModule
    ? (ReactPaginateModule.default as typeof ReactPaginateModule)
    : ReactPaginateModule;

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  return (
    <ReactPaginate
      pageCount={totalPages}
      pageRangeDisplayed={3}
      marginPagesDisplayed={1}
      forcePage={page - 1}
      onPageChange={({ selected }: { selected: number }) =>
        onPageChange(selected + 1)
      }
      containerClassName={css.pagination}
      activeClassName={css.active}
      previousLabel="←"
      nextLabel="→"
      previousAriaLabel="Previous page"
      nextAriaLabel="Next page"
      disableInitialCallback
    />
  );
}
