using System.ComponentModel.DataAnnotations;

namespace EcommerceApi.DTOs
{
    public class CreateProductReviewDto
    {
        [Range(1, 5)]
        public int Rating { get; set; }

        [Required]
        [StringLength(1000)]
        public string Comment { get; set; } = string.Empty;
    }
}