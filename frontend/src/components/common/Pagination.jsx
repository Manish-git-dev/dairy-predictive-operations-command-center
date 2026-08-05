import Button from "./Button";

const Pagination = ({ page = 1, totalPages = 1, onPageChange }) => {
  if (totalPages <= 1) {
    return null;
  }

  const previousDisabled = page <= 1;
  const nextDisabled = page >= totalPages;

  return (
    <div className="pagination">
      <Button
        variant="secondary"
        size="small"
        disabled={previousDisabled}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>

      <span className="pagination__info">
        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
      </span>

      <Button
        variant="secondary"
        size="small"
        disabled={nextDisabled}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
};

export default Pagination;
