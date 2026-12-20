import { Shield } from "lucide-react";
import { useSearchParams } from "react-router-dom";


interface ProductInfoProps {
  productName: string;
  productDescription?: string;
  price: number;
  currency?: string;
  author?: string;
  imageUrl?: string;
}

const ProductInfo = ({
  productName,
  productDescription,
  price,
  currency = "MT",
  author,
  imageUrl,
}: ProductInfoProps) => {
  const [searchParams] = useSearchParams();

  const price_ = parseFloat(searchParams.get("price"));
  const name = searchParams.get("name");
  const image_url = searchParams.get("image_url");
  console.log(image_url);
  return (
    <div className="flex items-start gap-3 p-3">
      {image_url && (
        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
          <img
            src={image_url}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
      )} 
      <div className="flex-1">
        <p className="text-sm text-muted-foreground">Está a pagar:</p>
        <h2 className="font-bold text-foreground text-lg leading-tight">
          {name}
        </h2>
        {productDescription && (
          <p className="text-sm text-muted-foreground">{name}</p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-muted-foreground">COMPRA 100% SEGURA</span>
          <Shield className="w-4 h-4 text-success" />
        </div>
        <p className="text-2xl font-bold text-primary mt-2">
          {price_.toFixed(2)} {currency}
        </p>
        {author && (
          <p className="text-xs text-muted-foreground">Author: {author}</p>
        )}
      </div>
    </div>
  );
};

export default ProductInfo;
