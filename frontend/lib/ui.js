import Swal from 'sweetalert2';
export { Swal };
export const toast = title => Swal.fire({ toast: true, position: 'top-end', icon: 'success', title, timer: 2500, timerProgressBar: true, showConfirmButton: false });
export const fail = e => Swal.fire('Something went wrong', e.message, 'error');
export const ask = async (title, confirmButtonText = 'Yes') => (await Swal.fire({ title, icon: 'question', showCancelButton: true, confirmButtonText })).isConfirmed;
