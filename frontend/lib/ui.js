import Swal from 'sweetalert2';
export { Swal };
export const toast = title => Swal.fire({ toast: true, position: 'top-end', icon: 'success', title, timer: 2000, showConfirmButton: false });
export const fail = e => Swal.fire('Something went wrong', e.message, 'error');
